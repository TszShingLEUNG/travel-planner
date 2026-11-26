(function () {
    let client = null;
    let signedIn = false;
    let userId = null;
    let session = null;
    let recoveryActive = false;
    let uiReady = false;
    let pendingAuthChange = false;
    const urlError = new URLSearchParams(location.hash.slice(1)).has('error') ||
        new URLSearchParams(location.search).has('error');
    let invalidLink = urlError;
    const get = id => document.getElementById(id);
    const status = message => { get('accountStatus').textContent = message; };

    function paintAccount() {
        get('accountSignedOut').classList.toggle('d-none', signedIn);
        get('accountSignedIn').classList.toggle('d-none', !signedIn || recoveryActive);
        get('accountRecovery').classList.toggle('d-none', !signedIn || !recoveryActive);
        get('accountEmailLabel').textContent = session ? session.user.email : '';
        if (recoveryActive) {
            window.switchTab('date-selection');
            status('Enter and confirm your new password.');
        } else if (invalidLink) {
            window.switchTab('date-selection');
            status('This account link is invalid or expired. Request a new password reset link or sign in again.');
        } else {
            status(signedIn ? 'Signed in for this tab.' : 'Sign in to use cloud trips and the map service.');
        }
    }

    if (window.supabase && window.TRAVEL_CONFIG) {
        client = window.supabase.createClient(
            window.TRAVEL_CONFIG.supabaseUrl,
            window.TRAVEL_CONFIG.supabasePublishableKey,
            {
                auth: { persistSession: false, autoRefreshToken: true },
                global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) }
            }
        );
        client.auth.onAuthStateChange((event, nextSession) => {
            const previousUserId = userId;
            session = nextSession;
            signedIn = Boolean(session);
            userId = session ? session.user.id : null;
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

    async function invokeMap(body) {
        if (!client) throw new Error('The account service could not load. Check your connection.');
        if (!signedIn) throw new Error('Sign in under Settings to use address search and routes.');
        const { data, error } = await client.functions.invoke('map-proxy', { body });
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

    document.addEventListener('DOMContentLoaded', function () {
        const busy = value => {
            get('signInBtn').disabled = value;
            get('signUpBtn').disabled = value;
            get('signOutBtn').disabled = value;
            get('forgotPasswordBtn').disabled = value;
            get('updatePasswordBtn').disabled = value;
            get('cancelRecoveryBtn').disabled = value;
        };
        if (!client) {
            status('Account service could not load. Check your connection and reload.');
            busy(true);
            return;
        }
        uiReady = true;
        paintAccount();
        if (pendingAuthChange) {
            pendingAuthChange = false;
            setTimeout(() => window.dispatchEvent(new Event('travel-auth-change')), 0);
        }

        async function authenticate(signUp) {
            const email = get('accountEmail').value.trim();
            const password = get('accountPassword').value;
            if (!email || !password) {
                status('Enter your email and password.');
                return;
            }
            busy(true);
            status(signUp ? 'Creating account...' : 'Signing in...');
            try {
                const credentials = { email, password };
                const { data, error } = signUp
                    ? await client.auth.signUp(credentials)
                    : await client.auth.signInWithPassword(credentials);
                if (error) throw error;
                if (signUp && !data.session) {
                    get('accountPassword').value = '';
                    status('Check your email to confirm your account, then return here and sign in.');
                }
            } catch (error) {
                status(error.message);
            } finally {
                busy(false);
            }
        }
        get('signInBtn').addEventListener('click', () => authenticate(false));
        get('signUpBtn').addEventListener('click', () => authenticate(true));
        get('forgotPasswordBtn').addEventListener('click', async () => {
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
        });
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

    window.TravelAccount = { invokeMap, isSignedIn: () => signedIn, getClient: () => client, getUserId: () => userId };
}());
