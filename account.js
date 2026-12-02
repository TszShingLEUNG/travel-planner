(function () {
    let client = null;
    let signedIn = false;
    let userId = null;
    let session = null;
    let recoveryActive = false;
    let uiReady = false;
    let pendingAuthChange = false;
    let sessionExpired = false;
    let expirationTimer = null;
    let expiring = false;
    let tabStorage;
    let authStorageKey;
    let expiryKey;
    let loginModal;
    let showLogin;
    const sessionLifetime = 4 * 60 * 60 * 1000;
    const urlError = new URLSearchParams(location.hash.slice(1)).has('error') ||
        new URLSearchParams(location.search).has('error');
    let invalidLink = urlError;
    const get = id => document.getElementById(id);
    const setText = (element, text) => {
        if (window.TravelI18n) window.TravelI18n.setText(element, text);
        else element.textContent = text;
    };
    const status = message => {
        setText(get('accountStatus'), message);
        setText(get('loginStatus'), message);
    };

    function paintAccount() {
        get('accountCard').classList.toggle('d-none', !signedIn);
        get('accountSignedIn').classList.toggle('d-none', !signedIn || recoveryActive);
        get('accountRecovery').classList.toggle('d-none', !signedIn || !recoveryActive);
        get('accountEmailLabel').textContent = session ? session.user.email : '';
        if (recoveryActive) {
            window.switchTab('date-selection');
            status('Enter and confirm your new password.');
        } else if (invalidLink) {
            status('This account link is invalid or expired. For signup, open Create account and resend confirmation. For password recovery, request a new reset link.');
        } else if (sessionExpired) {
            status('Your four-hour session expired. Sign in again.');
        } else {
            status(signedIn ? 'Signed in for up to four hours in this tab.' : 'Sign in to use cloud trips and the map service.');
        }
    }

    if (window.supabase && window.TRAVEL_CONFIG) {
        try {
            tabStorage = window.sessionStorage;
            tabStorage.setItem('etravel-storage-test', '1');
            tabStorage.removeItem('etravel-storage-test');
            authStorageKey = `sb-${new URL(window.TRAVEL_CONFIG.supabaseUrl).hostname.split('.')[0]}-auth-token`;
            expiryKey = `${authStorageKey}-etravel-expiry`;
        } catch (error) {
            console.error('Session storage is unavailable:', error);
            tabStorage = null;
        }
    }

    function expiresAt() {
        const value = tabStorage.getItem(expiryKey);
        if (value === null) return null;
        const time = Number(value);
        return Number.isSafeInteger(time) && time > 0 ? time : 0;
    }

    function resetExpiredStorage() {
        const expiry = expiresAt();
        if (expiry !== null && expiry <= Date.now()) {
            tabStorage.removeItem(authStorageKey);
            tabStorage.removeItem(expiryKey);
        }
        sessionExpired = false;
    }

    function checkExpiration() {
        const expiry = expiresAt();
        if (!signedIn || expiry === null || expiry > Date.now() || expiring) return;
        expiring = true;
        sessionExpired = true;
        signedIn = false;
        userId = null;
        session = null;
        recoveryActive = false;
        if (uiReady) {
            paintAccount();
            window.dispatchEvent(new Event('travel-auth-change'));
        } else {
            pendingAuthChange = true;
        }
        client.auth.signOut({ scope: 'local' }).then(({ error }) => {
            if (error) throw error;
        }).catch(error => {
            console.error('Could not revoke expired session:', error);
            if (uiReady) status('Your session expired, but server sign-out failed. Sign in again and sign out to retry.');
        }).finally(() => {
            tabStorage.removeItem(authStorageKey);
            tabStorage.removeItem(expiryKey);
            expiring = false;
        });
    }

    function scheduleExpiration() {
        clearTimeout(expirationTimer);
        const expiry = expiresAt();
        if (expiry !== null) expirationTimer = setTimeout(checkExpiration, Math.max(0, expiry - Date.now()));
    }

    if (tabStorage) {
        const callback = new URLSearchParams(location.hash.slice(1));
        if (callback.has('access_token') && ['signup', 'recovery'].includes(callback.get('type'))) resetExpiredStorage();
        const storage = {
            getItem(key) {
                if (key === authStorageKey) {
                    const expiry = expiresAt();
                    if (expiry === null || (expiry <= Date.now() && !expiring)) {
                        if (expiry !== null) sessionExpired = true;
                        tabStorage.removeItem(key);
                        return null;
                    }
                }
                return tabStorage.getItem(key);
            },
            setItem(key, value) {
                if (key === authStorageKey) {
                    const expiry = expiresAt();
                    if (expiry !== null && expiry <= Date.now()) throw new Error('Your four-hour session expired. Sign in again.');
                    if (expiry === null) tabStorage.setItem(expiryKey, String(Date.now() + sessionLifetime));
                }
                tabStorage.setItem(key, value);
            },
            removeItem(key) {
                tabStorage.removeItem(key);
                if (key === authStorageKey && !expiring) tabStorage.removeItem(expiryKey);
            }
        };
        client = window.supabase.createClient(
            window.TRAVEL_CONFIG.supabaseUrl,
            window.TRAVEL_CONFIG.supabasePublishableKey,
            {
                auth: { persistSession: true, autoRefreshToken: true, storage, storageKey: authStorageKey },
                global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) }
            }
        );
        client.auth.onAuthStateChange((event, nextSession) => {
            const previousUserId = userId;
            if (nextSession && expiresAt() === null) tabStorage.setItem(expiryKey, String(Date.now() + sessionLifetime));
            session = nextSession;
            signedIn = Boolean(session);
            userId = session ? session.user.id : null;
            if (signedIn && expiresAt() <= Date.now()) {
                checkExpiration();
                return;
            }
            if (signedIn) scheduleExpiration();
            else clearTimeout(expirationTimer);
            if (event === 'PASSWORD_RECOVERY' && signedIn) {
                recoveryActive = true;
                invalidLink = false;
            }
            if (event === 'SIGNED_IN' && signedIn) invalidLink = false;
            if (event === 'SIGNED_OUT') {
                recoveryActive = false;
                if (uiReady) {
                    get('newPassword').value = '';
                    get('confirmPassword').value = '';
                }
            }
            if (previousUserId !== userId) {
                pendingAuthChange = true;
                if (uiReady) get('accountPassword').value = '';
            }
            if (!uiReady) return;
            paintAccount();
            if (pendingAuthChange) {
                pendingAuthChange = false;
                setTimeout(() => window.dispatchEvent(new Event('travel-auth-change')), 0);
            }
        });
    }

    async function invokeService(name, body, signInMessage) {
        if (!client) throw new Error('The account service could not load. Check your connection.');
        checkExpiration();
        if (!signedIn) throw new Error(signInMessage);
        const { data, error } = await client.functions.invoke(name, { body });
        if (error) {
            let message = error.message;
            if (error.context instanceof Response) {
                try {
                    const details = await error.context.json();
                    if (details.error) message = details.error;
                } catch (parseError) {
                    message = `${message} (HTTP ${error.context.status}).`;
                }
            }
            throw new Error(message);
        }
        return data;
    }

    const invokeMap = body => invokeService('map-proxy', body, 'Sign in to use address search and routes.');
    const invokePlanner = body => invokeService('ai-planner', body, 'Sign in to use the AI planner.');

    document.addEventListener('DOMContentLoaded', function () {
        let accountBusy = false;
        const busy = value => {
            accountBusy = value;
            get('signInBtn').disabled = value;
            get('signUpBtn').disabled = value;
            get('submitSignupBtn').disabled = value;
            get('resendSignupBtn').disabled = value;
            get('signOutBtn').disabled = value;
            get('forgotPasswordBtn').disabled = value;
            get('sendResetBtn').disabled = value;
            get('backToSignInBtn').disabled = value;
            get('updatePasswordBtn').disabled = value;
            get('cancelRecoveryBtn').disabled = value;
        };
        if (!client) {
            status('Account service or browser session storage could not load. Check your connection and browser settings, then reload.');
            busy(true);
            return;
        }
        uiReady = true;
        document.addEventListener('visibilitychange', checkExpiration);

        const signupStatus = message => { setText(get('signupStatus'), message); };
        const signupModal = new bootstrap.Modal(get('signupModal'));
        loginModal = new bootstrap.Modal(get('loginModal'));
        let pendingSignup = false;
        let resetActive = false;
        function resetMode(active) {
            resetActive = active;
            setText(get('loginModalTitle'), active ? 'Forgot password' : 'Sign in');
            get('accountPasswordWrap').classList.toggle('d-none', active);
            get('accountPassword').disabled = active;
            get('loginActions').classList.toggle('d-none', active);
            get('forgotPasswordBtn').classList.toggle('d-none', active);
            get('resetActions').classList.toggle('d-none', !active);
        }
        showLogin = () => {
            if (signedIn) return;
            resetMode(false);
            loginModal.show();
        };
        get('loginModal').addEventListener('shown.bs.modal', () => get('accountEmail').focus());
        get('loginModal').addEventListener('hide.bs.modal', event => {
            if (accountBusy) event.preventDefault();
        });
        get('loginModal').addEventListener('hidden.bs.modal', () => {
            get('accountPassword').value = '';
            if (pendingSignup) {
                pendingSignup = false;
                signupModal.show();
            }
        });
        paintAccount();
        if (invalidLink && !signedIn) showLogin();
        if (pendingAuthChange) {
            pendingAuthChange = false;
            setTimeout(() => window.dispatchEvent(new Event('travel-auth-change')), 0);
        }
        get('signupModal').addEventListener('hide.bs.modal', event => {
            if (accountBusy) event.preventDefault();
        });
        get('signupModal').addEventListener('hidden.bs.modal', () => {
            get('signupPassword').value = '';
            get('signupConfirmPassword').value = '';
            signupStatus('');
        });
        get('signUpBtn').addEventListener('click', () => {
            get('signupEmail').value = get('accountEmail').value.trim();
            signupStatus('');
            pendingSignup = true;
            loginModal.hide();
        });

        function signupRedirect() {
            const url = new URL(window.TRAVEL_CONFIG.signupRedirectUrl);
            if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
                throw new Error('The signup confirmation URL must be a public HTTPS URL without credentials or extra parameters.');
            }
            return url.href;
        }

        async function signIn() {
            if (expiring) {
                status('Signing out the expired session. Please try again in a moment.');
                return;
            }
            const email = get('accountEmail').value.trim();
            const password = get('accountPassword').value;
            if (!email || !password) {
                status('Enter your email and password.');
                return;
            }
            busy(true);
            status('Signing in...');
            let success = false;
            try {
                resetExpiredStorage();
                const { data, error } = await client.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (!data.session) throw new Error('No login session was returned. Please try again.');
                success = true;
            } catch (error) {
                status(error.message);
            } finally {
                busy(false);
            }
            if (success) loginModal.hide();
        }
        get('loginForm').addEventListener('submit', event => {
            event.preventDefault();
            return resetActive ? requestPasswordReset() : signIn();
        });
        get('signupForm').addEventListener('submit', async event => {
            event.preventDefault();
            if (expiring) {
                signupStatus('Signing out the expired session. Please try again in a moment.');
                return;
            }
            const email = get('signupEmail').value.trim();
            const password = get('signupPassword').value;
            if (!email || !get('signupEmail').checkValidity() || !password) {
                signupStatus('Enter a valid email address and password.');
                return;
            }
            if (password !== get('signupConfirmPassword').value) {
                signupStatus('Enter the same password in both fields.');
                return;
            }
            busy(true);
            signupStatus('Creating account...');
            try {
                resetExpiredStorage();
                const { data, error } = await client.auth.signUp({
                    email, password, options: { emailRedirectTo: signupRedirect() }
                });
                if (error) throw error;
                get('accountEmail').value = email;
                get('signupPassword').value = '';
                get('signupConfirmPassword').value = '';
                if (data.session) {
                    signupStatus('Account created and signed in.');
                } else {
                    signupStatus('If registration can be completed, check your email for a confirmation link. If the link expires, use Resend confirmation.');
                }
            } catch (error) {
                signupStatus(`Could not create account: ${error.message}`);
            } finally {
                busy(false);
            }
        });
        get('resendSignupBtn').addEventListener('click', async () => {
            const email = get('signupEmail').value.trim();
            if (!email || !get('signupEmail').checkValidity()) {
                signupStatus('Enter the email address used to create your account.');
                return;
            }
            busy(true);
            signupStatus('Requesting a confirmation email...');
            try {
                const { error } = await client.auth.resend({
                    type: 'signup', email, options: { emailRedirectTo: signupRedirect() }
                });
                if (error) throw error;
                get('accountEmail').value = email;
                signupStatus('If this account needs confirmation, a new link has been sent. Check your inbox and spam folder.');
            } catch (error) {
                signupStatus(`Could not resend confirmation: ${error.message}`);
            } finally {
                busy(false);
            }
        });
        get('forgotPasswordBtn').addEventListener('click', () => {
            resetMode(true);
            status('Enter your email address to request a reset link.');
            get('accountEmail').focus();
        });
        get('backToSignInBtn').addEventListener('click', () => {
            resetMode(false);
            status('Sign in to use cloud trips and the map service.');
        });
        async function requestPasswordReset() {
            const email = get('accountEmail').value.trim();
            if (!email || !get('accountEmail').checkValidity()) {
                status('Enter a valid email address first.');
                return;
            }
            if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
                status('Password reset requires HTTPS or a local development server.');
                return;
            }
            const redirect = new URL(location.href);
            redirect.search = '';
            redirect.hash = '';
            busy(true);
            status('Requesting a password reset email...');
            try {
                const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: redirect.href });
                if (error) throw error;
                invalidLink = false;
                status('If an account exists for this email, a reset link has been sent. Check your inbox and spam folder.');
            } catch (error) {
                status(`Could not request a reset email: ${error.message}`);
            } finally {
                busy(false);
            }
        }
        get('updatePasswordBtn').addEventListener('click', async () => {
            const password = get('newPassword').value;
            if (!recoveryActive || !signedIn) {
                status('Open a valid password reset link before changing your password.');
                return;
            }
            if (!password || password !== get('confirmPassword').value) {
                status('Enter the same new password in both fields.');
                return;
            }
            busy(true);
            status('Updating password...');
            try {
                const { error } = await client.auth.updateUser({ password });
                if (error) throw error;
                get('newPassword').value = '';
                get('confirmPassword').value = '';
                recoveryActive = false;
                paintAccount();
                status('Password updated. You are signed in for this tab.');
            } catch (error) {
                status(`Could not update password: ${error.message}`);
            } finally {
                busy(false);
            }
        });
        async function signOut() {
            busy(true);
            try {
                const { error } = await client.auth.signOut({ scope: 'local' });
                if (error) throw error;
            } catch (error) {
                status(error.message);
            } finally {
                busy(false);
            }
        }
        get('signOutBtn').addEventListener('click', signOut);
        get('cancelRecoveryBtn').addEventListener('click', signOut);
    });

    window.TravelAccount = {
        invokeMap,
        invokePlanner,
        openSignIn: () => {
            if (!showLogin) {
                alert('Account service or browser session storage could not load. Check your connection and browser settings, then reload.');
                return;
            }
            showLogin();
        },
        isSignedIn: () => {
            if (tabStorage) checkExpiration();
            return signedIn;
        },
        getClient: () => client,
        getUserId: () => userId
    };
}());
