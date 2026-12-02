(function () {
    'use strict';
    const languages = ['en', 'zh-Hant', 'zh-Hans', 'ja', 'es', 'fr', 'ko', 'de'];
    const rows = `
Language|語言|语言|言語|Idioma|Langue|언어|Sprache
Your travel journal|你的旅遊日記|你的旅行日记|旅の記録|Tu diario de viaje|Votre carnet de voyage|나의 여행 일기|Dein Reisetagebuch
Plan a little adventure|計劃一趟旅程|计划一段旅程|旅を計画しよう|Planea una aventura|Préparez votre aventure|여행을 계획해 보세요|Plane dein Abenteuer
Sign in|登入|登录|ログイン|Iniciar sesión|Se connecter|로그인|Anmelden
to use cloud trips.|以使用雲端行程。|以使用云端行程。|してクラウド旅行を利用。|para usar viajes en la nube.|pour utiliser les voyages en ligne.|하여 클라우드 여행을 이용하세요.|um Cloud-Reisen zu nutzen.
Itinerary|行程|行程|旅程|Itinerario|Itinéraire|일정|Reiseplan
Expenses|開支|开支|支出|Gastos|Dépenses|경비|Ausgaben
Attractions|景點|景点|観光スポット|Lugares|Lieux|관광지|Orte
Settings|設定|设置|設定|Ajustes|Réglages|설정|Optionen
Current trip|目前行程|当前行程|現在の旅行|Viaje actual|Voyage actuel|현재 여행|Aktuelle Reise
Refresh trip|重新載入行程|重新加载行程|旅行を再読み込み|Actualizar viaje|Actualiser le voyage|여행 새로고침|Reise aktualisieren
Create invitation|建立邀請|创建邀请|招待を作成|Crear invitación|Créer une invitation|초대 만들기|Einladung erstellen
Create a new trip|建立新行程|创建新行程|新しい旅行を作成|Crear un viaje|Créer un voyage|새 여행 만들기|Neue Reise erstellen
New trip name|新行程名稱|新行程名称|新しい旅行名|Nombre del viaje|Nom du voyage|새 여행 이름|Name der neuen Reise
Create trip|建立行程|创建行程|旅行を作成|Crear viaje|Créer le voyage|여행 만들기|Reise erstellen
Invitation link|邀請連結|邀请链接|招待リンク|Enlace de invitación|Lien d'invitation|초대 링크|Einladungslink
Copy|複製|复制|コピー|Copiar|Copier|복사|Kopieren
Cloud account|雲端帳戶|云端账户|クラウドアカウント|Cuenta en la nube|Compte en ligne|클라우드 계정|Cloud-Konto
Your account|你的帳戶|你的账户|アカウント|Tu cuenta|Votre compte|내 계정|Dein Konto
Sign out|登出|退出登录|ログアウト|Cerrar sesión|Se déconnecter|로그아웃|Abmelden
Choose a new password for your account.|請為帳戶設定新密碼。|请为账户设置新密码。|新しいパスワードを設定してください。|Elige una contraseña nueva.|Choisissez un nouveau mot de passe.|새 비밀번호를 설정하세요.|Wähle ein neues Passwort.
New password|新密碼|新密码|新しいパスワード|Nueva contraseña|Nouveau mot de passe|새 비밀번호|Neues Passwort
Confirm new password|確認新密碼|确认新密码|新しいパスワードを確認|Confirmar nueva contraseña|Confirmer le nouveau mot de passe|새 비밀번호 확인|Neues Passwort bestätigen
Update password|更新密碼|更新密码|パスワードを更新|Actualizar contraseña|Modifier le mot de passe|비밀번호 변경|Passwort ändern
Cancel|取消|取消|キャンセル|Cancelar|Annuler|취소|Abbrechen
Itinerary Settings|行程設定|行程设置|旅程の設定|Ajustes del itinerario|Paramètres de l'itinéraire|일정 설정|Reiseplaneinstellungen
Start Date|開始日期|开始日期|開始日|Fecha de inicio|Date de début|시작 날짜|Startdatum
End Date|結束日期|结束日期|終了日|Fecha de fin|Date de fin|종료 날짜|Enddatum
Start Location|出發地|出发地|出発地|Lugar de salida|Lieu de départ|출발지|Startort
End Location|目的地|目的地|到着地|Destino|Destination|도착지|Zielort
Save|儲存|保存|保存|Guardar|Enregistrer|저장|Speichern
Clear|清除|清除|消去|Borrar|Effacer|지우기|Löschen
Reference Links|參考連結|参考链接|参考リンク|Enlaces de referencia|Liens utiles|참고 링크|Referenzlinks
Add|新增|添加|追加|Añadir|Ajouter|추가|Hinzufügen
Your next adventure|你的下一趟旅程|你的下一段旅程|次の旅へ|Tu próxima aventura|Votre prochaine aventure|다음 여행|Dein nächstes Abenteuer
Trip|旅行|旅行|旅行|Viaje|Voyage|여행|Reise
Trip itinerary|旅遊行程|旅行行程|旅行日程|Itinerario de viaje|Itinéraire du voyage|여행 일정|Reiseplan
Set trip dates to begin.|設定行程日期以開始。|设置行程日期以开始。|旅行日程を設定してください。|Define las fechas del viaje.|Définissez les dates du voyage.|여행 날짜를 설정하세요.|Lege die Reisedaten fest.
Select dates to begin planning|選擇日期以開始計劃|选择日期以开始计划|日付を選んで計画を始めましょう|Elige las fechas para empezar|Choisissez les dates pour commencer|날짜를 선택해 계획을 시작하세요|Wähle Daten, um zu beginnen
Explore your day|探索一天的行程|探索一天的行程|一日の旅を見よう|Explora tu día|Explorez votre journée|하루 일정 살펴보기|Entdecke deinen Tag
Your route, at a glance|一眼看清路線|一眼看清路线|ルートをひと目で|Tu ruta de un vistazo|Votre trajet en un coup d'œil|한눈에 보는 경로|Deine Route auf einen Blick
Find places &|搜尋地點及|搜索地点及|場所を探して|Encuentra lugares y|Trouvez des lieux et|장소를 찾고|Orte finden und
plan your way|規劃路線|规划路线|ルートを計画|planifica tu ruta|planifiez votre trajet|경로를 계획하세요|Route planen
Prev|上一天|前一天|前へ|Anterior|Précédent|이전|Zurück
Next|下一天|后一天|次へ|Siguiente|Suivant|다음|Weiter
Set trip dates and add locations to see them on the map.|設定日期並加入地點，即可在地圖上查看。|设置日期并添加地点，即可在地图上查看。|日程と場所を追加すると地図に表示されます。|Añade fechas y lugares para verlos en el mapa.|Ajoutez des dates et des lieux pour les voir sur la carte.|날짜와 장소를 추가하면 지도에 표시됩니다.|Füge Daten und Orte hinzu, um sie auf der Karte zu sehen.
Expense Tracker|開支追蹤|开支追踪|支出管理|Registro de gastos|Suivi des dépenses|경비 관리|Ausgabenübersicht
· Record Spending|· 記錄開支|· 记录开支|・支出を記録|· Registrar gastos|· Enregistrer les dépenses|· 지출 기록|· Ausgaben erfassen
Date|日期|日期|日付|Fecha|Date|날짜|Datum
Category|分類|分类|カテゴリー|Categoría|Catégorie|분류|Kategorie
Note|備註|备注|メモ|Nota|Note|메모|Notiz
Method|付款方式|付款方式|支払方法|Método|Moyen de paiement|결제 수단|Zahlungsart
Amount|金額|金额|金額|Importe|Montant|금액|Betrag
Action|操作|操作|操作|Acción|Action|작업|Aktion
No records yet.|暫無記錄。|暂无记录。|記録はまだありません。|Aún no hay registros.|Aucun enregistrement.|기록이 없습니다.|Noch keine Einträge.
Saved Attractions|已收藏景點|已收藏景点|保存したスポット|Lugares guardados|Lieux enregistrés|저장한 관광지|Gespeicherte Orte
· Favorites|· 收藏|· 收藏|・お気に入り|· Favoritos|· Favoris|· 즐겨찾기|· Favoriten
Email|電郵|邮箱|メールアドレス|Correo electrónico|Adresse e-mail|이메일|E-Mail
Password|密碼|密码|パスワード|Contraseña|Mot de passe|비밀번호|Passwort
Create account|建立帳戶|创建账户|アカウントを作成|Crear cuenta|Créer un compte|계정 만들기|Konto erstellen
Forgot password?|忘記密碼？|忘记密码？|パスワードを忘れた場合|¿Olvidaste tu contraseña?|Mot de passe oublié ?|비밀번호를 잊으셨나요?|Passwort vergessen?
Forgot password|忘記密碼|忘记密码|パスワードを再設定|Recuperar contraseña|Mot de passe oublié|비밀번호 찾기|Passwort vergessen
Send reset link|傳送重設連結|发送重置链接|再設定リンクを送信|Enviar enlace|Envoyer le lien|재설정 링크 보내기|Link senden
Back to sign in|返回登入|返回登录|ログインに戻る|Volver al inicio de sesión|Retour à la connexion|로그인으로 돌아가기|Zurück zur Anmeldung
Enter your details, then confirm your email before signing in.|輸入資料，確認電郵後登入。|输入信息，确认邮箱后登录。|情報を入力し、メールを確認してからログインしてください。|Introduce tus datos y confirma tu correo antes de iniciar sesión.|Saisissez vos informations et confirmez votre e-mail avant de vous connecter.|정보를 입력하고 이메일을 확인한 후 로그인하세요.|Gib deine Daten ein und bestätige vor der Anmeldung deine E-Mail.
Confirm password|確認密碼|确认密码|パスワードを確認|Confirmar contraseña|Confirmer le mot de passe|비밀번호 확인|Passwort bestätigen
Resend confirmation|重寄確認信|重新发送确认邮件|確認メールを再送|Reenviar confirmación|Renvoyer la confirmation|확인 메일 다시 보내기|Bestätigung erneut senden
Close|關閉|关闭|閉じる|Cerrar|Fermer|닫기|Schließen
Add New Record|新增開支記錄|添加开支记录|支出を追加|Añadir gasto|Ajouter une dépense|지출 추가|Ausgabe hinzufügen
Currency|貨幣|货币|通貨|Moneda|Devise|통화|Währung
Cash|現金|现金|現金|Efectivo|Espèces|현금|Bargeld
Credit Card|信用卡|信用卡|クレジットカード|Tarjeta de crédito|Carte bancaire|신용카드|Kreditkarte
IC Card|IC 卡|IC 卡|ICカード|Tarjeta IC|Carte IC|교통카드|IC-Karte
Food|餐飲|餐饮|食事|Comida|Repas|식사|Essen
Transport|交通|交通|交通|Transporte|Transport|교통|Transport
Shopping|購物|购物|買い物|Compras|Achats|쇼핑|Einkaufen
Ticket|門票|门票|チケット|Entrada|Billet|입장권|Ticket
Hotel|酒店|酒店|ホテル|Hotel|Hôtel|호텔|Hotel
Other|其他|其他|その他|Otros|Autre|기타|Sonstiges
Note (Optional)|備註（選填）|备注（选填）|メモ（任意）|Nota (opcional)|Note (facultatif)|메모 (선택)|Notiz (optional)
Save Record|儲存記錄|保存记录|記録を保存|Guardar registro|Enregistrer|기록 저장|Eintrag speichern
Edit Record|編輯記錄|编辑记录|記録を編集|Editar registro|Modifier l'entrée|기록 수정|Eintrag bearbeiten
Edit expense|編輯開支|编辑开支|支出を編集|Editar gasto|Modifier la dépense|경비 수정|Ausgabe bearbeiten
AI suggestions|AI 景點建議|AI 景点建议|AI おすすめスポット|Sugerencias de IA|Suggestions IA|AI 추천|KI-Vorschläge
Enter only a public city name. The city and travel style are sent to the AI service; do not enter booking links or private details.|只輸入公開城市名稱。城市及旅遊模式會傳送至 AI 服務；請勿輸入預訂連結或私人資料。|只输入公开城市名称。城市及旅行模式会发送至 AI 服务；请勿输入预订链接或私人资料。|公開されている都市名のみを入力してください。都市と旅行スタイルが AI に送信されます。予約リンクや個人情報を入力しないでください。|Introduce solo una ciudad pública. La ciudad y el estilo se envían a la IA; no incluyas enlaces de reserva ni datos privados.|Saisissez uniquement une ville publique. La ville et le style sont transmis à l'IA ; n'indiquez ni liens de réservation ni données privées.|공개된 도시 이름만 입력하세요. 도시와 여행 방식이 AI로 전송됩니다. 예약 링크나 개인 정보는 입력하지 마세요.|Gib nur einen öffentlichen Stadtnamen ein. Stadt und Reisestil werden an die KI gesendet; keine Buchungslinks oder privaten Daten eingeben.
Destination city|目的地城市|目的地城市|目的地の都市|Ciudad de destino|Ville de destination|목적지 도시|Zielstadt
Travel style|旅遊模式|旅行模式|旅行スタイル|Estilo de viaje|Style de voyage|여행 스타일|Reisestil
First-time highlights|初訪精華|初访精华|初めての名所|Imprescindibles para la primera visita|Incontournables pour une première visite|첫 방문 명소|Highlights für den ersten Besuch
Local culture|在地文化|当地文化|地元文化|Cultura local|Culture locale|현지 문화|Lokale Kultur
Nature and relaxation|自然悠閒|自然休闲|自然とリラックス|Naturaleza y relax|Nature et détente|자연과 휴식|Natur und Entspannung
Suggest attractions|建議景點|推荐景点|観光スポットを提案|Sugerir lugares|Suggérer des lieux|관광지 추천|Sehenswürdigkeiten vorschlagen
AI suggestions may be incorrect. Check each place and location before adding it. Ratings are retrieved separately from Google Maps.|AI 建議可能有誤，加入前請核對每個地點及位置。評分會另外向 Google Maps 查詢。|AI 建议可能有误，加入前请核对每个地点及位置。评分会另外向 Google Maps 查询。|AI の提案は誤っている場合があります。追加前に場所と位置を確認してください。評価は Google Maps から別途取得します。|Las sugerencias de IA pueden ser incorrectas. Comprueba cada lugar antes de añadirlo. Las valoraciones se consultan por separado en Google Maps.|Les suggestions IA peuvent être erronées. Vérifiez chaque lieu avant l'ajout. Les notes sont obtenues séparément depuis Google Maps.|AI 추천은 부정확할 수 있습니다. 추가 전에 장소와 위치를 확인하세요. 평점은 Google Maps에서 별도로 가져옵니다.|KI-Vorschläge können falsch sein. Prüfe jeden Ort vor dem Hinzufügen. Bewertungen werden separat von Google Maps abgerufen.
Check Google rating|查詢 Google 評分|查询 Google 评分|Google の評価を確認|Consultar valoración de Google|Consulter la note Google|Google 평점 확인|Google-Bewertung prüfen
Suggest nearby restaurants|建議附近餐廳|推荐附近餐厅|近くの飲食店を提案|Sugerir restaurantes cercanos|Suggérer des restaurants proches|주변 식당 추천|Restaurants in der Nähe vorschlagen
Google Maps result — check that this is the same place.|Google Maps 搜尋結果，請核對是否為同一地點。|Google Maps 搜索结果，请核对是否为同一地点。|Google Maps の検索結果です。同じ場所か確認してください。|Resultado de Google Maps: comprueba que sea el mismo lugar.|Résultat Google Maps : vérifiez qu'il s'agit du même lieu.|Google Maps 검색 결과입니다. 같은 장소인지 확인하세요.|Google Maps-Ergebnis: Prüfe, ob es derselbe Ort ist.
No Google rating available.|沒有 Google 評分。|没有 Google 评分。|Google の評価はありません。|No hay valoración de Google.|Aucune note Google disponible.|Google 평점이 없습니다.|Keine Google-Bewertung verfügbar.
Some reviews could not be displayed with the required attribution.|部分評論缺少所需來源資訊，無法顯示。|部分评论缺少所需来源信息，无法显示。|必要な著者情報がないため表示できないレビューがあります。|Algunas reseñas no pueden mostrarse sin la atribución requerida.|Certains avis ne peuvent pas être affichés sans les mentions requises.|필수 출처 정보가 없어 일부 리뷰를 표시할 수 없습니다.|Einige Rezensionen können ohne erforderliche Quellenangabe nicht angezeigt werden.
No matching Google result found.|找不到相符的 Google 搜尋結果。|找不到相符的 Google 搜索结果。|一致する Google の結果が見つかりません。|No se encontró un resultado coincidente en Google.|Aucun résultat Google correspondant.|일치하는 Google 검색 결과가 없습니다.|Kein passendes Google-Ergebnis gefunden.
Loading suggestions...|正在載入建議…|正在加载建议…|提案を読み込み中…|Cargando sugerencias...|Chargement des suggestions...|추천을 불러오는 중...|Vorschläge werden geladen...
Enter a destination city.|請輸入目的地城市。|请输入目的地城市。|目的地の都市を入力してください。|Introduce una ciudad de destino.|Saisissez une ville de destination.|목적지 도시를 입력하세요.|Gib eine Zielstadt ein.
No suggestions were returned.|沒有收到建議。|没有收到建议。|提案が返されませんでした。|No se recibieron sugerencias.|Aucune suggestion reçue.|추천 결과가 없습니다.|Es wurden keine Vorschläge zurückgegeben.
Sign in to use the AI planner.|請登入以使用 AI 規劃。|请登录以使用 AI 规划。|AI プランナーを使うにはログインしてください。|Inicia sesión para usar el planificador de IA.|Connectez-vous pour utiliser le planificateur IA.|AI 플래너를 사용하려면 로그인하세요.|Melde dich an, um den KI-Planer zu nutzen.
This account is not permitted to use the AI planner.|此帳戶沒有使用 AI 規劃的權限。|此账户没有使用 AI 规划的权限。|このアカウントには AI プランナーの使用権限がありません。|Esta cuenta no puede usar el planificador de IA.|Ce compte n'est pas autorisé à utiliser le planificateur IA.|이 계정은 AI 플래너를 사용할 수 없습니다.|Dieses Konto darf den KI-Planer nicht verwenden.
Enter a city without private booking details.|請輸入城市名稱，不要輸入私人預訂資料。|请输入城市名称，不要输入私人预订资料。|予約情報を含めずに都市名を入力してください。|Introduce una ciudad sin datos privados de reserva.|Saisissez une ville sans données privées de réservation.|개인 예약 정보 없이 도시 이름을 입력하세요.|Gib eine Stadt ohne private Buchungsdaten ein.
This planner service has not been configured by the administrator.|管理員尚未設定此規劃服務。|管理员尚未设置此规划服务。|管理者がプランナーサービスを設定していません。|El administrador aún no ha configurado este servicio.|L'administrateur n'a pas encore configuré ce service.|관리자가 플래너 서비스를 설정하지 않았습니다.|Der Administrator hat diesen Planungsdienst noch nicht eingerichtet.
The daily planner limit has been reached. Try again after midnight Hong Kong time.|已達每日規劃次數上限，請於香港時間午夜後再試。|已达每日规划次数上限，请于香港时间午夜后再试。|本日の上限に達しました。香港時間の翌日午前0時以降に再試行してください。|Se alcanzó el límite diario. Inténtalo después de medianoche en Hong Kong.|La limite quotidienne est atteinte. Réessayez après minuit à Hong Kong.|일일 한도에 도달했습니다. 홍콩 시간 자정 이후 다시 시도하세요.|Das Tageslimit ist erreicht. Versuche es nach Mitternacht Hongkonger Zeit erneut.
Planner request failed. Check the configuration and try again.|規劃服務請求失敗，請檢查設定後重試。|规划服务请求失败，请检查设置后重试。|プランナーの要求に失敗しました。設定を確認して再試行してください。|Falló la solicitud. Comprueba la configuración e inténtalo de nuevo.|La demande a échoué. Vérifiez la configuration et réessayez.|플래너 요청에 실패했습니다. 설정을 확인하고 다시 시도하세요.|Die Planungsanfrage ist fehlgeschlagen. Prüfe die Konfiguration und versuche es erneut.
This expense no longer exists. Refresh the trip and try again.|此開支已不存在，請重新載入行程後再試。|此开支已不存在，请重新加载行程后再试。|この支出は存在しません。旅行を再読み込みして再試行してください。|Este gasto ya no existe. Actualiza el viaje y vuelve a intentarlo.|Cette dépense n'existe plus. Actualisez le voyage et réessayez.|이 경비가 더 이상 없습니다. 여행을 새로고침하고 다시 시도하세요.|Diese Ausgabe existiert nicht mehr. Aktualisiere die Reise und versuche es erneut.
This expense changed or was deleted. Refresh the trip and try again.|此開支已更改或刪除，請重新載入行程後再試。|此开支已更改或删除，请重新加载行程后再试。|この支出は変更または削除されました。旅行を再読み込みして再試行してください。|Este gasto cambió o se eliminó. Actualiza el viaje y vuelve a intentarlo.|Cette dépense a été modifiée ou supprimée. Actualisez le voyage et réessayez.|이 경비가 변경되었거나 삭제되었습니다. 여행을 새로고침하고 다시 시도하세요.|Diese Ausgabe wurde geändert oder gelöscht. Aktualisiere die Reise und versuche es erneut.
The trip changed. Reopen the expense and try again.|行程已更改，請重新開啟開支記錄後再試。|行程已更改，请重新打开开支记录后再试。|旅行が変更されました。支出を開き直して再試行してください。|El viaje cambió. Vuelve a abrir el gasto e inténtalo de nuevo.|Le voyage a changé. Rouvrez la dépense et réessayez.|여행이 변경되었습니다. 경비를 다시 열고 시도하세요.|Die Reise hat sich geändert. Öffne die Ausgabe erneut und versuche es noch einmal.
Add Scenic Spot|新增景點|添加景点|スポットを追加|Añadir lugar|Ajouter un lieu|장소 추가|Ort hinzufügen
Edit Scenic Spot|編輯景點|编辑景点|スポットを編集|Editar lugar|Modifier le lieu|장소 수정|Ort bearbeiten
Select Day|選擇日期|选择日期|日を選択|Seleccionar día|Choisir le jour|날짜 선택|Tag auswählen
Spot Name|景點名稱|景点名称|スポット名|Nombre del lugar|Nom du lieu|장소 이름|Name des Ortes
Address|地址|地址|住所|Dirección|Adresse|주소|Adresse
Find on map|在地圖上搜尋|在地图上搜索|地図で検索|Buscar en el mapa|Trouver sur la carte|지도에서 찾기|Auf Karte suchen
Transport to next spot|前往下一景點的交通方式|前往下一景点的交通方式|次のスポットへの交通手段|Transporte al siguiente lugar|Transport vers le lieu suivant|다음 장소까지 이동 수단|Transport zum nächsten Ort
Walking|步行|步行|徒歩|A pie|À pied|도보|Zu Fuß
Driving|駕車|驾车|車|En coche|En voiture|자동차|Auto
Public transport (illustrative line)|公共交通（示意線）|公共交通（示意线）|公共交通機関（参考線）|Transporte público (línea ilustrativa)|Transport public (ligne indicative)|대중교통 (예시 선)|ÖPNV (schematische Linie)
Start Time|開始時間|开始时间|開始時刻|Hora de inicio|Heure de début|시작 시간|Startzeit
End Time|結束時間|结束时间|終了時刻|Hora de fin|Heure de fin|종료 시간|Endzeit
Cross overnight|跨越午夜|跨越午夜|日をまたぐ|Cruza la medianoche|Passe minuit|자정 넘김|Über Mitternacht
The spot appears on every day from its start through its end date.|景點會顯示在開始至結束日期的每一天。|景点会显示在开始至结束日期的每一天。|開始日から終了日まで毎日表示されます。|El lugar aparece cada día entre las fechas de inicio y fin.|Le lieu apparaît chaque jour entre les dates de début et de fin.|시작일부터 종료일까지 매일 표시됩니다.|Der Ort erscheint an jedem Tag zwischen Start- und Enddatum.
Saved Attraction|已收藏景點|已收藏景点|保存したスポット|Lugar guardado|Lieu enregistré|저장한 관광지|Gespeicherter Ort
Name|名稱|名称|名前|Nombre|Nom|이름|Name
Swap Day Content|交換日期內容|交换日期内容|日程の内容を入れ替え|Intercambiar días|Échanger les jours|일정 바꾸기|Tagesinhalte tauschen
Swap content of|交換以下日期的內容：|交换以下日期的内容：|入れ替える日：|Intercambiar el contenido de|Échanger le contenu de|바꿀 날짜:|Inhalt tauschen von
with:|與：|与：|と：|con:|avec :|대상:|mit:
Swap|交換|交换|入れ替え|Intercambiar|Échanger|바꾸기|Tauschen
Add to Itinerary|加入行程|加入行程|旅程に追加|Añadir al itinerario|Ajouter à l'itinéraire|일정에 추가|Zum Reiseplan hinzufügen
to:|至：|至：|追加先：|a:|à :|대상:|zu:
e.g. Tokyo|例如：東京|例如：东京|例：東京|Ej. Tokio|Ex. Tokyo|예: 도쿄|z. B. Tokio
e.g. Osaka|例如：大阪|例如：大阪|例：大阪|Ej. Osaka|Ex. Osaka|예: 오사카|z. B. Osaka
Title (e.g. Blog)|標題（例如：網誌）|标题（例如：博客）|タイトル（例：ブログ）|Título (ej. blog)|Titre (ex. blog)|제목 (예: 블로그)|Titel (z. B. Blog)
URL (https://...)|網址（https://...）|网址（https://...）|URL（https://...）|URL (https://...)|URL (https://...)|URL (https://...)|URL (https://...)
Add spot|新增景點|添加景点|スポットを追加|Añadir lugar|Ajouter un lieu|장소 추가|Ort hinzufügen
Itinerary day|行程日期|行程日期|旅程の日|Día del itinerario|Jour de l'itinéraire|일정 날짜|Reisetag
Itinerary map|行程地圖|行程地图|旅程マップ|Mapa del itinerario|Carte de l'itinéraire|일정 지도|Reisekarte
Attraction location preview|景點位置預覽|景点位置预览|スポットの位置プレビュー|Vista previa del lugar|Aperçu de la position|관광지 위치 미리보기|Ortsvorschau
Shrink map|縮小地圖|缩小地图|地図を縮小|Reducir mapa|Réduire la carte|지도 축소|Karte verkleinern
Expand map|放大地圖|放大地图|地図を拡大|Ampliar mapa|Agrandir la carte|지도 확대|Karte vergrößern
Zoom in|放大|放大|拡大|Acercar|Zoom avant|확대|Vergrößern
Zoom out|縮小|缩小|縮小|Alejar|Zoom arrière|축소|Verkleinern
Show my location|顯示我的位置|显示我的位置|現在地を表示|Mostrar mi ubicación|Afficher ma position|내 위치 표시|Meinen Standort anzeigen
Export expenses to Excel|匯出開支至 Excel|导出开支到 Excel|支出をExcelに出力|Exportar gastos a Excel|Exporter les dépenses vers Excel|경비를 Excel로 내보내기|Ausgaben nach Excel exportieren
Add expense|新增開支|添加开支|支出を追加|Añadir gasto|Ajouter une dépense|경비 추가|Ausgabe hinzufügen
Add attraction|新增收藏景點|添加收藏景点|お気に入りを追加|Añadir lugar|Ajouter un lieu|관광지 추가|Sehenswürdigkeit hinzufügen
Details...|詳細資料…|详细信息…|詳細…|Detalles...|Détails...|상세 내용...|Details...
e.g., Tokyo Tower|例如：東京鐵塔|例如：东京塔|例：東京タワー|Ej.: Torre de Tokio|Ex. : tour de Tokyo|예: 도쿄 타워|z. B. Tokyo Tower
e.g., Minato City, Tokyo|例如：東京都港區|例如：东京都港区|例：東京都港区|Ej.: Minato, Tokio|Ex. : Minato, Tokyo|예: 도쿄 미나토구|z. B. Minato, Tokio
e.g., Kyoto Temple|例如：京都寺廟|例如：京都寺庙|例：京都の寺院|Ej.: templo de Kioto|Ex. : temple de Kyoto|예: 교토 사원|z. B. Tempel in Kyoto
Address...|地址…|地址…|住所…|Dirección...|Adresse...|주소...|Adresse...
No trips yet|暫無行程|暂无行程|旅行はまだありません|Aún no hay viajes|Aucun voyage|여행이 없습니다|Noch keine Reisen
No links saved yet.|暫無參考連結。|暂无参考链接。|リンクはまだありません。|Aún no hay enlaces.|Aucun lien enregistré.|저장된 링크가 없습니다.|Noch keine Links.
No records yet|暫無記錄|暂无记录|記録はありません|Sin registros|Aucun enregistrement|기록 없음|Keine Einträge
Could not save your language preference in this browser.|無法在此瀏覽器記住語言設定。|无法在此浏览器记住语言设置。|このブラウザーに言語設定を保存できません。|No se pudo guardar el idioma en este navegador.|Impossible d'enregistrer la langue dans ce navigateur.|이 브라우저에 언어 설정을 저장할 수 없습니다.|Die Spracheinstellung konnte in diesem Browser nicht gespeichert werden.
Day|第|第|日目|Día|Jour|일차|Tag
Days|天|天|日間|días|jours|일|Tage
Update|更新|更新|更新|Actualizar|Modifier|수정|Aktualisieren
Edit|編輯|编辑|編集|Editar|Modifier|수정|Bearbeiten
Delete|刪除|删除|削除|Eliminar|Supprimer|삭제|Löschen
No address|沒有地址|没有地址|住所なし|Sin dirección|Sans adresse|주소 없음|Keine Adresse
No saved attractions yet.|暫無收藏景點。|暂无收藏景点。|保存したスポットはありません。|Aún no hay lugares guardados.|Aucun lieu enregistré.|저장한 관광지가 없습니다.|Noch keine gespeicherten Orte.
No spots added yet.|暫未加入景點。|暂未添加景点。|スポットはまだありません。|Aún no hay lugares.|Aucun lieu ajouté.|추가된 장소가 없습니다.|Noch keine Orte hinzugefügt.
Use the + button to plan this day.|按 + 安排這一天。|按 + 安排这一天。|＋ボタンで予定を追加できます。|Usa + para planear este día.|Utilisez + pour planifier cette journée.|+ 버튼으로 일정을 계획하세요.|Plane diesen Tag mit der +-Taste.
Anytime|任何時間|任何时间|時刻未定|Cualquier hora|À tout moment|시간 미정|Jederzeit
Swap Content|交換內容|交换内容|内容を入れ替え|Intercambiar contenido|Échanger le contenu|내용 바꾸기|Inhalte tauschen
Show on map|在地圖顯示|在地图显示|地図に表示|Mostrar en el mapa|Afficher sur la carte|지도에 표시|Auf Karte anzeigen
Open in Google Maps|在 Google Maps 開啟|在 Google Maps 打开|Google マップで開く|Abrir en Google Maps|Ouvrir dans Google Maps|Google 지도에서 열기|In Google Maps öffnen
Edit spot|編輯景點|编辑景点|スポットを編集|Editar lugar|Modifier le lieu|장소 수정|Ort bearbeiten
Delete spot|刪除景點|删除景点|スポットを削除|Eliminar lugar|Supprimer le lieu|장소 삭제|Ort löschen
Delete expense|刪除開支|删除开支|支出を削除|Eliminar gasto|Supprimer la dépense|경비 삭제|Ausgabe löschen
Attraction actions|景點操作|景点操作|スポットの操作|Acciones del lugar|Actions du lieu|관광지 작업|Ortsaktionen
Edit Attraction|編輯收藏景點|编辑收藏景点|お気に入りを編集|Editar lugar guardado|Modifier le lieu enregistré|저장한 관광지 수정|Gespeicherten Ort bearbeiten
Add Attraction|新增收藏景點|添加收藏景点|お気に入りを追加|Añadir lugar guardado|Ajouter un lieu enregistré|관광지 추가|Ort speichern
Add locations to see them on the map.|加入地點以在地圖顯示。|添加地点以在地图显示。|場所を追加すると地図に表示されます。|Añade lugares para verlos en el mapa.|Ajoutez des lieux pour les voir sur la carte.|장소를 추가하면 지도에 표시됩니다.|Füge Orte hinzu, um sie auf der Karte zu sehen.
{count} spot(s) need an address lookup before they can appear on the map.|有 {count} 個景點需要先搜尋地址才能在地圖上顯示。|有 {count} 个景点需要先搜索地址才能在地图上显示。|{count}件のスポットを地図に表示するには住所の検索が必要です。|Busca la dirección de {count} lugar(es) para mostrarlos en el mapa.|Recherchez l'adresse de {count} lieu(x) pour les afficher sur la carte.|장소 {count}개의 주소를 검색해야 지도에 표시됩니다.|Für {count} Ort(e) muss die Adresse gesucht werden, bevor sie auf der Karte erscheinen.
Create a trip to start planning.|建立行程以開始計劃。|创建行程以开始计划。|旅行を作成して計画を始めましょう。|Crea un viaje para empezar.|Créez un voyage pour commencer.|여행을 만들어 계획을 시작하세요.|Erstelle eine Reise, um zu beginnen.
Loading trip from the cloud...|正在從雲端載入行程…|正在从云端加载行程…|クラウドから旅行を読み込み中…|Cargando el viaje...|Chargement du voyage...|클라우드에서 여행 불러오는 중...|Reise wird geladen...
Cloud trip loaded. Members share itinerary, expenses and attractions.|已載入雲端行程，成員共用行程、開支及景點。|已加载云端行程，成员共享行程、开支及景点。|旅行を読み込みました。メンバーは旅程、支出、スポットを共有します。|Viaje cargado. Los miembros comparten itinerario, gastos y lugares.|Voyage chargé. Les membres partagent itinéraire, dépenses et lieux.|여행을 불러왔습니다. 구성원이 일정, 경비, 관광지를 공유합니다.|Reise geladen. Mitglieder teilen Reiseplan, Ausgaben und Orte.
Saving to the cloud...|正在儲存至雲端…|正在保存至云端…|クラウドに保存中…|Guardando en la nube...|Enregistrement en ligne...|클라우드에 저장 중...|In der Cloud speichern...
Saved to the cloud.|已儲存至雲端。|已保存至云端。|クラウドに保存しました。|Guardado en la nube.|Enregistré en ligne.|클라우드에 저장했습니다.|In der Cloud gespeichert.
Latest changes loaded from the cloud.|已從雲端載入最新變更。|已从云端加载最新更改。|最新の変更を読み込みました。|Últimos cambios cargados.|Dernières modifications chargées.|최신 변경사항을 불러왔습니다.|Neueste Änderungen geladen.
Trip is up to date.|行程已是最新。|行程已是最新。|旅行は最新です。|El viaje está actualizado.|Le voyage est à jour.|여행이 최신 상태입니다.|Die Reise ist aktuell.
Enter a trip name.|請輸入行程名稱。|请输入行程名称。|旅行名を入力してください。|Introduce un nombre para el viaje.|Saisissez un nom de voyage.|여행 이름을 입력하세요.|Gib einen Reisenamen ein.
Sign in and select a trip before saving.|請先登入並選擇行程，再儲存。|请先登录并选择行程，再保存。|保存する前にログインして旅行を選択してください。|Inicia sesión y selecciona un viaje antes de guardar.|Connectez-vous et choisissez un voyage avant d'enregistrer.|저장하기 전에 로그인하고 여행을 선택하세요.|Melde dich an und wähle vor dem Speichern eine Reise.
Another cloud operation is in progress. Try again.|另一項雲端操作正在進行，請稍後重試。|另一项云端操作正在进行，请稍后重试。|別のクラウド操作が進行中です。後でもう一度お試しください。|Hay otra operación en curso. Inténtalo de nuevo.|Une autre opération est en cours. Réessayez.|다른 클라우드 작업이 진행 중입니다. 다시 시도하세요.|Ein anderer Cloud-Vorgang läuft. Versuche es erneut.
Another member changed this trip. Your edit was not saved; refresh the trip, then try again.|另一位成員已更改行程，你的修改未有儲存；請重新載入行程後再試。|另一位成员已更改行程，你的修改未保存；请重新加载行程后再试。|別のメンバーが旅行を変更したため、編集は保存されませんでした。旅行を再読み込みして再試行してください。|Otro miembro cambió el viaje. No se guardaron tus cambios; actualiza el viaje y vuelve a intentarlo.|Un autre membre a modifié le voyage. Vos modifications ne sont pas enregistrées ; actualisez et réessayez.|다른 구성원이 여행을 변경하여 수정 내용이 저장되지 않았습니다. 여행을 새로고침하고 다시 시도하세요.|Ein anderes Mitglied hat die Reise geändert. Deine Änderung wurde nicht gespeichert; aktualisiere die Reise und versuche es erneut.
Account or trip changed while saving. Refresh to check the result.|儲存時帳戶或行程已變更，請重新載入以檢查結果。|保存时账户或行程已更改，请重新加载以检查结果。|保存中にアカウントまたは旅行が変更されました。再読み込みして結果を確認してください。|La cuenta o el viaje cambió al guardar. Actualiza para comprobar el resultado.|Le compte ou le voyage a changé pendant l'enregistrement. Actualisez pour vérifier le résultat.|저장 중 계정이나 여행이 변경되었습니다. 새로고침하여 결과를 확인하세요.|Konto oder Reise wurde beim Speichern geändert. Aktualisiere, um das Ergebnis zu prüfen.
Sign in to join the shared trip.|登入以加入共享行程。|登录以加入共享行程。|共有旅行に参加するにはログインしてください。|Inicia sesión para unirte al viaje compartido.|Connectez-vous pour rejoindre le voyage partagé.|공유 여행에 참여하려면 로그인하세요.|Melde dich an, um der geteilten Reise beizutreten.
Sign in to join the shared trip. After email confirmation, open the invitation link again.|登入以加入共享行程。確認電郵後，請再次開啟邀請連結。|登录以加入共享行程。确认邮箱后，请再次打开邀请链接。|共有旅行に参加するにはログインしてください。メール確認後、招待リンクを再度開いてください。|Inicia sesión para unirte al viaje. Tras confirmar el correo, abre de nuevo la invitación.|Connectez-vous pour rejoindre le voyage. Après confirmation de l'e-mail, ouvrez à nouveau l'invitation.|공유 여행에 참여하려면 로그인하세요. 이메일 확인 후 초대 링크를 다시 여세요.|Melde dich für die geteilte Reise an. Öffne den Einladungslink nach der E-Mail-Bestätigung erneut.
Invitation expires in 7 days. Creating another link invalidates this one.|邀請七天後過期；建立另一條連結會令此連結失效。|邀请七天后过期；创建另一条链接会使此链接失效。|招待は7日後に期限切れになります。新しいリンクを作成すると、このリンクは無効になります。|La invitación caduca en 7 días. Crear otro enlace invalida este.|L'invitation expire dans 7 jours. Créer un autre lien invalide celui-ci.|초대는 7일 후 만료됩니다. 새 링크를 만들면 이 링크가 무효화됩니다.|Die Einladung läuft in 7 Tagen ab. Ein neuer Link macht diesen ungültig.
Invitation copied. Share it only with people you trust.|已複製邀請，請只與信任的人分享。|已复制邀请，请只与信任的人分享。|招待をコピーしました。信頼できる人にのみ共有してください。|Invitación copiada. Compártela solo con personas de confianza.|Invitation copiée. Partagez-la uniquement avec des personnes de confiance.|초대를 복사했습니다. 신뢰하는 사람과만 공유하세요.|Einladung kopiert. Teile sie nur mit vertrauenswürdigen Personen.
Could not copy automatically. Select and copy the invitation link.|無法自動複製，請選取並複製邀請連結。|无法自动复制，请选取并复制邀请链接。|自動コピーできません。招待リンクを選択してコピーしてください。|No se pudo copiar. Selecciona y copia el enlace.|Copie impossible. Sélectionnez et copiez le lien.|자동 복사할 수 없습니다. 초대 링크를 선택하여 복사하세요.|Automatisches Kopieren fehlgeschlagen. Markiere und kopiere den Einladungslink.
Sign in to access cloud trips.|登入以使用雲端行程。|登录以使用云端行程。|ログインしてクラウド旅行を利用してください。|Inicia sesión para acceder a tus viajes.|Connectez-vous pour accéder aux voyages.|클라우드 여행에 접근하려면 로그인하세요.|Melde dich für Cloud-Reisen an.
Sign in to use cloud trips and the map service.|登入以使用雲端行程及地圖服務。|登录以使用云端行程及地图服务。|クラウド旅行と地図を利用するにはログインしてください。|Inicia sesión para usar los viajes y el mapa.|Connectez-vous pour utiliser les voyages et la carte.|클라우드 여행과 지도를 이용하려면 로그인하세요.|Melde dich für Cloud-Reisen und die Karte an.
Signed in for up to four hours in this tab.|此分頁的登入有效期最長為四小時。|此标签页的登录有效期最长为四小时。|このタブで最長4時間ログインできます。|Sesión iniciada hasta cuatro horas en esta pestaña.|Connecté jusqu'à quatre heures dans cet onglet.|이 탭에서 최대 4시간 로그인됩니다.|In diesem Tab bis zu vier Stunden angemeldet.
Enter your email and password.|請輸入電郵及密碼。|请输入邮箱和密码。|メールアドレスとパスワードを入力してください。|Introduce tu correo y contraseña.|Saisissez votre e-mail et votre mot de passe.|이메일과 비밀번호를 입력하세요.|Gib E-Mail und Passwort ein.
Signing in...|正在登入…|正在登录…|ログイン中…|Iniciando sesión...|Connexion en cours...|로그인 중...|Anmeldung läuft...
Enter your email address to request a reset link.|輸入電郵以取得重設連結。|输入邮箱以获取重置链接。|再設定リンクを受け取るメールアドレスを入力してください。|Introduce tu correo para solicitar un enlace.|Saisissez votre e-mail pour recevoir un lien.|재설정 링크를 받을 이메일을 입력하세요.|Gib deine E-Mail für einen Link ein.
Enter a valid email address first.|請先輸入有效電郵。|请先输入有效邮箱。|有効なメールアドレスを入力してください。|Introduce un correo válido.|Saisissez une adresse e-mail valide.|올바른 이메일을 입력하세요.|Gib zuerst eine gültige E-Mail-Adresse ein.
Requesting a password reset email...|正在要求密碼重設電郵…|正在请求密码重置邮件…|再設定メールをリクエスト中…|Solicitando correo de restablecimiento...|Demande de réinitialisation en cours...|비밀번호 재설정 메일 요청 중...|E-Mail zum Zurücksetzen wird angefordert...
If an account exists for this email, a reset link has been sent. Check your inbox and spam folder.|如該電郵有帳戶，重設連結已寄出。請檢查收件匣及垃圾郵件。|如该邮箱有账户，重置链接已发出。请检查收件箱及垃圾邮件。|アカウントが存在する場合、再設定リンクを送信しました。受信箱と迷惑メールを確認してください。|Si existe una cuenta, se ha enviado un enlace. Revisa tu correo y spam.|Si un compte existe, un lien a été envoyé. Vérifiez votre boîte et vos indésirables.|계정이 있다면 링크를 보냈습니다. 받은 편지함과 스팸함을 확인하세요.|Falls ein Konto besteht, wurde ein Link gesendet. Prüfe Posteingang und Spam.
Enter a valid email address and password.|請輸入有效電郵及密碼。|请输入有效邮箱和密码。|有効なメールアドレスとパスワードを入力してください。|Introduce un correo válido y una contraseña.|Saisissez un e-mail valide et un mot de passe.|올바른 이메일과 비밀번호를 입력하세요.|Gib eine gültige E-Mail und ein Passwort ein.
Enter the same password in both fields.|兩個欄位的密碼必須相同。|两个字段的密码必须相同。|両方に同じパスワードを入力してください。|Introduce la misma contraseña en ambos campos.|Saisissez le même mot de passe dans les deux champs.|두 칸에 같은 비밀번호를 입력하세요.|Gib in beiden Feldern dasselbe Passwort ein.
Creating account...|正在建立帳戶…|正在创建账户…|アカウントを作成中…|Creando cuenta...|Création du compte...|계정 생성 중...|Konto wird erstellt...
Account created and signed in.|帳戶已建立並已登入。|账户已创建并已登录。|アカウントを作成してログインしました。|Cuenta creada y sesión iniciada.|Compte créé et connecté.|계정이 생성되고 로그인되었습니다.|Konto erstellt und angemeldet.
If registration can be completed, check your email for a confirmation link. If the link expires, use Resend confirmation.|如可完成註冊，請查看電郵中的確認連結；如連結過期，請重寄確認信。|如可完成注册，请查看邮箱中的确认链接；如链接过期，请重新发送确认邮件。|登録可能な場合、確認リンクをメールで確認してください。期限切れの場合は確認メールを再送してください。|Si se puede completar el registro, busca el enlace en tu correo. Si caduca, reenvía la confirmación.|Si l'inscription peut être terminée, consultez le lien envoyé par e-mail. S'il expire, renvoyez la confirmation.|등록이 가능하면 이메일의 확인 링크를 확인하세요. 만료되면 확인 메일을 다시 보내세요.|Wenn die Registrierung möglich ist, prüfe den Bestätigungslink in deiner E-Mail. Bei Ablauf sende die Bestätigung erneut.
If this account needs confirmation, a new link has been sent. Check your inbox and spam folder.|如帳戶需要確認，新的連結已寄出。請檢查收件匣及垃圾郵件。|如账户需要确认，新的链接已发出。请检查收件箱及垃圾邮件。|確認が必要な場合、新しいリンクを送信しました。受信箱と迷惑メールを確認してください。|Si la cuenta necesita confirmación, se ha enviado un enlace. Revisa tu correo y spam.|Si le compte nécessite une confirmation, un lien a été envoyé. Vérifiez votre boîte et vos indésirables.|계정 확인이 필요하면 새 링크를 보냈습니다. 받은 편지함과 스팸함을 확인하세요.|Falls eine Bestätigung nötig ist, wurde ein neuer Link gesendet. Prüfe Posteingang und Spam.
Enter the email address used to create your account.|請輸入註冊帳戶時使用的電郵。|请输入注册账户时使用的邮箱。|登録時のメールアドレスを入力してください。|Introduce el correo usado para crear la cuenta.|Saisissez l'e-mail utilisé pour créer le compte.|계정 생성에 사용한 이메일을 입력하세요.|Gib die E-Mail-Adresse des Kontos ein.
Requesting a confirmation email...|正在要求確認電郵…|正在请求确认邮件…|確認メールをリクエスト中…|Solicitando correo de confirmación...|Demande de confirmation en cours...|확인 메일 요청 중...|Bestätigungs-E-Mail wird angefordert...
Enter and confirm your new password.|請輸入並確認新密碼。|请输入并确认新密码。|新しいパスワードを入力して確認してください。|Introduce y confirma tu nueva contraseña.|Saisissez et confirmez votre nouveau mot de passe.|새 비밀번호를 입력하고 확인하세요.|Gib dein neues Passwort ein und bestätige es.
Enter the same new password in both fields.|兩個欄位的新密碼必須相同。|两个字段的新密码必须相同。|両方に同じ新しいパスワードを入力してください。|Introduce la misma contraseña nueva en ambos campos.|Saisissez le même nouveau mot de passe dans les deux champs.|두 칸에 같은 새 비밀번호를 입력하세요.|Gib in beiden Feldern dasselbe neue Passwort ein.
Updating password...|正在更新密碼…|正在更新密码…|パスワードを更新中…|Actualizando contraseña...|Modification du mot de passe...|비밀번호 변경 중...|Passwort wird geändert...
Password updated. You are signed in for this tab.|密碼已更新，此分頁已登入。|密码已更新，此标签页已登录。|パスワードを更新しました。このタブでログイン中です。|Contraseña actualizada. Sesión iniciada en esta pestaña.|Mot de passe modifié. Vous êtes connecté dans cet onglet.|비밀번호를 변경했습니다. 이 탭에서 로그인되었습니다.|Passwort geändert. Du bist in diesem Tab angemeldet.
Your four-hour session expired. Sign in again.|四小時登入已過期，請重新登入。|四小时登录已过期，请重新登录。|4時間のセッションが切れました。再度ログインしてください。|Tu sesión de cuatro horas ha caducado. Inicia sesión de nuevo.|Votre session de quatre heures a expiré. Reconnectez-vous.|4시간 세션이 만료되었습니다. 다시 로그인하세요.|Deine vierstündige Sitzung ist abgelaufen. Melde dich erneut an.
This account link is invalid or expired. For signup, open Create account and resend confirmation. For password recovery, request a new reset link.|帳戶連結無效或已過期。註冊請開啟「建立帳戶」重寄確認信；重設密碼請申請新連結。|账户链接无效或已过期。注册请打开「创建账户」重发确认邮件；重置密码请申请新链接。|リンクが無効か期限切れです。登録確認メールを再送するか、パスワード再設定リンクを再申請してください。|El enlace no es válido o ha caducado. Reenvía la confirmación o solicita otro enlace de restablecimiento.|Le lien est invalide ou expiré. Renvoyez la confirmation ou demandez un nouveau lien de réinitialisation.|링크가 유효하지 않거나 만료되었습니다. 확인 메일을 다시 보내거나 재설정 링크를 요청하세요.|Der Link ist ungültig oder abgelaufen. Sende die Bestätigung erneut oder fordere einen neuen Zurücksetzungslink an.
Sign in and select a trip before exporting expenses.|請先登入並選擇行程，再匯出開支。|请先登录并选择行程，再导出开支。|支出を出力するにはログインして旅行を選択してください。|Inicia sesión y selecciona un viaje antes de exportar.|Connectez-vous et choisissez un voyage avant l'export.|내보내기 전에 로그인하고 여행을 선택하세요.|Melde dich an und wähle vor dem Export eine Reise.
Preparing Excel file...|正在準備 Excel 檔案…|正在准备 Excel 文件…|Excelファイルを準備中…|Preparando archivo Excel...|Préparation du fichier Excel...|Excel 파일 준비 중...|Excel-Datei wird vorbereitet...
There are no expenses to export.|沒有可匯出的開支。|没有可导出的开支。|出力する支出がありません。|No hay gastos para exportar.|Aucune dépense à exporter.|내보낼 경비가 없습니다.|Keine Ausgaben zum Exportieren.
Excel download started.|Excel 檔案已開始下載。|Excel 文件已开始下载。|Excelのダウンロードを開始しました。|La descarga de Excel ha comenzado.|Le téléchargement Excel a commencé.|Excel 다운로드가 시작되었습니다.|Excel-Download wurde gestartet.
Find the address to place this spot on the map.|搜尋地址以在地圖上顯示景點。|搜索地址以在地图上显示景点。|住所を検索して地図に表示します。|Busca la dirección para mostrar el lugar en el mapa.|Recherchez l'adresse pour placer le lieu sur la carte.|주소를 검색하여 지도에 장소를 표시하세요.|Suche die Adresse, um den Ort auf der Karte anzuzeigen.
Find and confirm the address on the map before saving.|請先搜尋地址並確認地圖位置，再儲存。|请先搜索地址并确认地图位置，再保存。|保存する前に住所を検索し、位置を確認してください。|Busca la dirección y comprueba la ubicación antes de guardar.|Recherchez l'adresse et vérifiez la position avant d'enregistrer.|저장하기 전에 주소를 검색하고 위치를 확인하세요.|Suche die Adresse und prüfe den Standort vor dem Speichern.
Edit this attraction and find its address on the map before adding it to the itinerary.|請先編輯此收藏景點並搜尋地址，再加入行程。|请先编辑此收藏景点并搜索地址，再加入行程。|旅程に追加する前に、このスポットを編集して住所を検索してください。|Edita este lugar y busca su dirección antes de añadirlo al itinerario.|Modifiez ce lieu et recherchez son adresse avant de l'ajouter à l'itinéraire.|일정에 추가하기 전에 관광지를 수정하고 주소를 검색하세요.|Bearbeite diesen Ort und suche seine Adresse, bevor du ihn zum Reiseplan hinzufügst.
This attraction no longer exists. Refresh the trip and try again.|此景點已不存在，請重新載入行程後再試。|此景点已不存在，请重新加载行程后再试。|このスポットは存在しません。旅行を再読み込みして再試行してください。|Este lugar ya no existe. Actualiza el viaje y vuelve a intentarlo.|Ce lieu n'existe plus. Actualisez le voyage et réessayez.|이 관광지는 더 이상 존재하지 않습니다. 여행을 새로고침하고 다시 시도하세요.|Dieser Ort existiert nicht mehr. Aktualisiere die Reise und versuche es erneut.
Location selected: {lat}, {lon}.|已選擇位置：{lat}，{lon}。|已选择位置：{lat}，{lon}。|選択した位置：{lat}, {lon}。|Ubicación seleccionada: {lat}, {lon}.|Position sélectionnée : {lat}, {lon}.|선택한 위치: {lat}, {lon}.|Standort ausgewählt: {lat}, {lon}.
Found: {label}. Check this is the correct location.|已找到：{label}。請確認位置正確。|已找到：{label}。请确认位置正确。|検索結果：{label}。正しい場所か確認してください。|Encontrado: {label}. Comprueba que sea la ubicación correcta.|Résultat : {label}. Vérifiez que la position est correcte.|검색 결과: {label}. 올바른 위치인지 확인하세요.|Gefunden: {label}. Prüfe, ob der Standort stimmt.
No matching address found. Try a more specific address.|找不到相符地址，請嘗試輸入更詳細的地址。|找不到匹配地址，请尝试输入更详细的地址。|一致する住所がありません。より詳しい住所を入力してください。|No se encontró la dirección. Prueba con una más precisa.|Aucune adresse trouvée. Essayez une adresse plus précise.|일치하는 주소가 없습니다. 더 자세한 주소를 입력하세요.|Keine passende Adresse gefunden. Gib eine genauere Adresse ein.
The address service returned invalid coordinates.|地址服務回傳了無效座標。|地址服务返回了无效坐标。|住所検索サービスが無効な座標を返しました。|El servicio de direcciones devolvió coordenadas no válidas.|Le service d'adresse a renvoyé des coordonnées invalides.|주소 서비스가 잘못된 좌표를 반환했습니다.|Der Adressdienst hat ungültige Koordinaten zurückgegeben.
Enter an address first.|請先輸入地址。|请先输入地址。|住所を入力してください。|Introduce primero una dirección.|Saisissez d'abord une adresse.|먼저 주소를 입력하세요.|Gib zuerst eine Adresse ein.
Sign in to use address search.|登入以使用地址搜尋。|登录以使用地址搜索。|住所検索にはログインしてください。|Inicia sesión para buscar direcciones.|Connectez-vous pour rechercher une adresse.|주소를 검색하려면 로그인하세요.|Melde dich für die Adresssuche an.
Searching for address...|正在搜尋地址…|正在搜索地址…|住所を検索中…|Buscando dirección...|Recherche de l'adresse...|주소 검색 중...|Adresse wird gesucht...
Map could not load. Check your connection and reload.|無法載入地圖。請檢查網絡並重新整理。|无法加载地图。请检查网络并重新加载。|地図を読み込めません。接続を確認して再読み込みしてください。|No se pudo cargar el mapa. Comprueba la conexión y recarga.|Impossible de charger la carte. Vérifiez la connexion et actualisez.|지도를 불러올 수 없습니다. 연결을 확인하고 새로고침하세요.|Karte konnte nicht geladen werden. Prüfe die Verbindung und lade neu.
Loading routes...|正在載入路線…|正在加载路线…|ルートを読み込み中…|Cargando rutas...|Chargement des itinéraires...|경로 불러오는 중...|Routen werden geladen...
Routes follow the day’s start-time order.|路線按當天開始時間排序。|路线按当天开始时间排序。|ルートは開始時刻順です。|Las rutas siguen el orden de inicio del día.|Les trajets suivent l'ordre des heures de début.|경로는 시작 시간순입니다.|Routen folgen der Reihenfolge der Startzeiten.
Dashed public transport lines are illustrative, not actual transit routes.|公共交通虛線僅供示意，並非實際路線。|公共交通虚线仅供示意，并非实际路线。|公共交通の点線は参考であり、実際の経路ではありません。|Las líneas discontinuas son ilustrativas, no rutas reales.|Les lignes pointillées sont indicatives, pas des trajets réels.|대중교통 점선은 예시이며 실제 경로가 아닙니다.|Gestrichelte ÖPNV-Linien sind schematisch und keine echten Routen.
Sign in to display walking and driving routes.|登入以顯示步行及駕車路線。|登录以显示步行及驾车路线。|徒歩・車のルートを表示するにはログインしてください。|Inicia sesión para ver rutas a pie y en coche.|Connectez-vous pour afficher les trajets à pied et en voiture.|도보 및 운전 경로를 보려면 로그인하세요.|Melde dich an, um Fuß- und Fahrtrouten anzuzeigen.
This spot has no map location. Edit it and use Find on map first.|此景點沒有地圖位置。請先編輯並使用地圖搜尋。|此景点没有地图位置。请先编辑并使用地图搜索。|位置がありません。編集して地図で検索してください。|Este lugar no tiene ubicación. Edítalo y búscalo en el mapa.|Ce lieu n'a pas de position. Modifiez-le et recherchez-le sur la carte.|위치가 없습니다. 수정하여 지도에서 먼저 찾으세요.|Dieser Ort hat keine Kartenposition. Bearbeite und suche ihn zuerst.
Location is not supported by this browser.|此瀏覽器不支援定位。|此浏览器不支持定位。|このブラウザーは位置情報に対応していません。|Este navegador no admite ubicación.|Ce navigateur ne prend pas en charge la géolocalisation.|이 브라우저는 위치 기능을 지원하지 않습니다.|Dieser Browser unterstützt keine Standortbestimmung.
Finding your location...|正在尋找你的位置…|正在查找你的位置…|現在地を取得中…|Buscando tu ubicación...|Recherche de votre position...|내 위치 찾는 중...|Standort wird ermittelt...
Your location is shown on the map and is not saved.|你的位置已顯示在地圖上，不會儲存。|你的位置已显示在地图上，不会保存。|現在地を地図に表示しました。保存はされません。|Tu ubicación se muestra en el mapa y no se guarda.|Votre position est affichée sur la carte et n'est pas enregistrée.|현재 위치가 지도에 표시되며 저장되지 않습니다.|Dein Standort wird angezeigt und nicht gespeichert.
Location permission was denied.|定位權限被拒絕。|定位权限被拒绝。|位置情報の許可が拒否されました。|Se ha denegado el permiso de ubicación.|L'accès à la position a été refusé.|위치 권한이 거부되었습니다.|Standortzugriff wurde verweigert.
Your location is unavailable.|無法取得你的位置。|无法获取你的位置。|現在地を取得できません。|Tu ubicación no está disponible.|Votre position est indisponible.|위치를 사용할 수 없습니다.|Dein Standort ist nicht verfügbar.
Location request timed out.|定位要求逾時。|定位请求超时。|位置情報の取得がタイムアウトしました。|La solicitud de ubicación agotó el tiempo.|La demande de position a expiré.|위치 요청 시간이 초과되었습니다.|Standortanfrage ist abgelaufen.
Could not determine your location.|無法確定你的位置。|无法确定你的位置。|現在地を特定できません。|No se pudo determinar tu ubicación.|Impossible de déterminer votre position.|위치를 확인할 수 없습니다.|Dein Standort konnte nicht ermittelt werden.
Check your browser settings and try again.|請檢查瀏覽器設定並重試。|请检查浏览器设置并重试。|ブラウザーの設定を確認して再試行してください。|Comprueba la configuración del navegador y vuelve a intentarlo.|Vérifiez les paramètres du navigateur et réessayez.|브라우저 설정을 확인하고 다시 시도하세요.|Prüfe deine Browsereinstellungen und versuche es erneut.
Please set dates first.|請先設定行程日期。|请先设置行程日期。|先に日程を設定してください。|Define primero las fechas.|Définissez d'abord les dates.|먼저 날짜를 설정하세요.|Lege zuerst die Daten fest.
Please select both start and end dates.|請選擇開始及結束日期。|请选择开始及结束日期。|開始日と終了日を選択してください。|Selecciona la fecha de inicio y fin.|Sélectionnez les dates de début et de fin.|시작일과 종료일을 선택하세요.|Wähle Start- und Enddatum.
End date must be on or after the start date.|結束日期不可早於開始日期。|结束日期不可早于开始日期。|終了日は開始日以降にしてください。|La fecha de fin no puede ser anterior a la de inicio.|La date de fin doit être égale ou postérieure à la date de début.|종료일은 시작일 이후여야 합니다.|Das Enddatum darf nicht vor dem Startdatum liegen.
End date must be after start date.|結束日期必須在開始日期之後。|结束日期必须在开始日期之后。|終了日は開始日より後にしてください。|La fecha de fin debe ser posterior al inicio.|La date de fin doit suivre la date de début.|종료일은 시작일 이후여야 합니다.|Das Enddatum muss nach dem Startdatum liegen.
An overnight spot would end outside the new trip dates. Edit it before shortening the trip.|跨日景點將超出新行程日期，請先編輯景點。|跨日景点将超出新行程日期，请先编辑景点。|日をまたぐ予定が新しい期間を超えます。先に予定を編集してください。|Un lugar nocturno terminaría fuera de las fechas nuevas. Edítalo antes de acortar el viaje.|Un lieu de nuit dépasserait les nouvelles dates. Modifiez-le avant de raccourcir le voyage.|자정을 넘기는 장소가 새 여행 기간을 벗어납니다. 먼저 수정하세요.|Ein übernächtiger Ort liegt außerhalb der neuen Reisedaten. Bearbeite ihn zuerst.
Clear this trip’s dates, itinerary spots and expenses for all members?|確定為所有成員清除行程日期、景點及開支？|确定为所有成员清除行程日期、景点及开支？|全メンバーの旅行日程、スポット、支出を消去しますか？|¿Borrar fechas, lugares y gastos del viaje para todos los miembros?|Effacer les dates, lieux et dépenses pour tous les membres ?|모든 구성원의 여행 날짜, 장소, 경비를 지울까요?|Reisedaten, Orte und Ausgaben für alle Mitglieder löschen?
Please enter a spot name|請輸入景點名稱|请输入景点名称|スポット名を入力してください|Introduce el nombre del lugar|Saisissez le nom du lieu|장소 이름을 입력하세요|Gib einen Ortsnamen ein
Delete this spot from every day on which it appears?|從所有顯示此景點的日期中刪除？|从所有显示此景点的日期中删除？|このスポットを表示されるすべての日から削除しますか？|¿Eliminar este lugar de todos los días en que aparece?|Supprimer ce lieu de tous les jours où il apparaît ?|이 장소가 표시되는 모든 날짜에서 삭제할까요?|Diesen Ort aus allen Tagen entfernen, an denen er erscheint?
Please fill in Date and Amount.|請填寫日期及金額。|请填写日期及金额。|日付と金額を入力してください。|Introduce la fecha y el importe.|Saisissez la date et le montant.|날짜와 금액을 입력하세요.|Gib Datum und Betrag ein.
Delete this record?|確定刪除此記錄？|确定删除此记录？|この記録を削除しますか？|¿Eliminar este registro?|Supprimer cet enregistrement ?|이 기록을 삭제할까요?|Diesen Eintrag löschen?
Name is required|必須輸入名稱|必须输入名称|名前を入力してください|El nombre es obligatorio|Le nom est obligatoire|이름을 입력하세요|Name ist erforderlich
Delete this attraction?|確定刪除此收藏景點？|确定删除此收藏景点？|このお気に入りを削除しますか？|¿Eliminar este lugar guardado?|Supprimer ce lieu enregistré ?|이 관광지를 삭제할까요?|Diesen gespeicherten Ort löschen?
Please set up your trip dates first.|請先設定行程日期。|请先设置行程日期。|先に旅行日程を設定してください。|Define primero las fechas del viaje.|Définissez d'abord les dates du voyage.|먼저 여행 날짜를 설정하세요.|Lege zuerst die Reisedaten fest.
Added to itinerary!|已加入行程！|已加入行程！|旅程に追加しました！|¡Añadido al itinerario!|Ajouté à l'itinéraire !|일정에 추가했습니다!|Zum Reiseplan hinzugefügt!
Please enter both title and URL|請輸入標題及網址|请输入标题及网址|タイトルとURLを入力してください|Introduce el título y la URL|Saisissez le titre et l'URL|제목과 URL을 입력하세요|Gib Titel und URL ein
Please enter a valid http:// or https:// URL.|請輸入有效的 http:// 或 https:// 網址。|请输入有效的 http:// 或 https:// 网址。|有効な http:// または https:// のURLを入力してください。|Introduce una URL http:// o https:// válida.|Saisissez une URL http:// ou https:// valide.|올바른 http:// 또는 https:// URL을 입력하세요.|Gib eine gültige http://- oder https://-URL ein.
Delete this link?|確定刪除此連結？|确定删除此链接？|このリンクを削除しますか？|¿Eliminar este enlace?|Supprimer ce lien ?|이 링크를 삭제할까요?|Diesen Link löschen?
Select another day to swap.|請選擇另一個日期交換。|请选择另一个日期交换。|入れ替える別の日を選択してください。|Selecciona otro día para intercambiar.|Choisissez un autre jour à échanger.|바꿀 다른 날짜를 선택하세요.|Wähle einen anderen Tag zum Tauschen.
Days containing an overnight spot cannot be swapped. Edit the spot dates instead.|包含跨日景點的日期不能交換，請改為編輯景點日期。|包含跨日景点的日期不能交换，请改为编辑景点日期。|日をまたぐ予定のある日は入れ替えできません。予定の日付を編集してください。|No se pueden intercambiar días con lugares nocturnos. Edita las fechas.|Les jours contenant un lieu de nuit ne peuvent pas être échangés. Modifiez ses dates.|자정을 넘기는 장소가 있는 날짜는 바꿀 수 없습니다. 장소 날짜를 수정하세요.|Tage mit übernächtigen Orten können nicht getauscht werden. Bearbeite deren Daten.
Enter a valid end date.|請輸入有效的結束日期。|请输入有效的结束日期。|有効な終了日を入力してください。|Introduce una fecha de fin válida.|Saisissez une date de fin valide.|올바른 종료일을 입력하세요.|Gib ein gültiges Enddatum ein.
Select a valid start day.|請選擇有效的開始日期。|请选择有效的开始日期。|有効な開始日を選択してください。|Selecciona un día de inicio válido.|Choisissez un jour de début valide.|올바른 시작일을 선택하세요.|Wähle einen gültigen Starttag.
End time is before start time. Select Cross overnight for a later end date.|結束時間早於開始時間。如需跨日，請選擇「跨越午夜」。|结束时间早于开始时间。如需跨日，请选择「跨越午夜」。|終了時刻が開始時刻より前です。翌日以降の場合は「日をまたぐ」を選択してください。|La hora de fin es anterior. Selecciona cruzar medianoche para terminar otro día.|L'heure de fin précède le début. Sélectionnez le passage de minuit pour finir un autre jour.|종료 시간이 시작 시간보다 빠릅니다. 다음 날 종료하려면 자정 넘김을 선택하세요.|Die Endzeit liegt vor der Startzeit. Wähle „Über Mitternacht“ für ein späteres Enddatum.
Enter the start time, end date and end time for an overnight spot.|跨日景點必須輸入開始時間、結束日期及結束時間。|跨日景点必须输入开始时间、结束日期及结束时间。|日をまたぐ予定の開始時刻、終了日、終了時刻を入力してください。|Introduce la hora de inicio, la fecha y la hora de fin.|Saisissez l'heure de début, la date et l'heure de fin.|자정을 넘기는 장소의 시작 시간, 종료일과 종료 시간을 입력하세요.|Gib Startzeit, Enddatum und Endzeit für den übernächtigen Ort ein.
The end date must be after the start day.|結束日期必須在開始日期之後。|结束日期必须在开始日期之后。|終了日は開始日より後にしてください。|La fecha de fin debe ser posterior al inicio.|La date de fin doit suivre le jour de début.|종료일은 시작일 이후여야 합니다.|Das Enddatum muss nach dem Starttag liegen.
The end date must be within the trip. Extend the trip first.|結束日期必須在行程內，請先延長行程。|结束日期必须在行程内，请先延长行程。|終了日は旅行期間内にしてください。先に旅行期間を延長してください。|La fecha de fin debe estar dentro del viaje. Amplía el viaje primero.|La date de fin doit être comprise dans le voyage. Prolongez-le d'abord.|종료일은 여행 기간 내여야 합니다. 먼저 여행을 연장하세요.|Das Enddatum muss innerhalb der Reise liegen. Verlängere zuerst die Reise.
Import screenshot|匯入截圖|导入截图|スクリーンショットを読み込む|Importar captura|Importer une capture|스크린샷 가져오기|Screenshot importieren
Images are processed on this device. The OCR engine and language data are downloaded when first used; images are not sent to OpenRouter.|圖片在此裝置內處理。首次使用會下載文字辨識程式及語言資料；圖片不會傳送至 OpenRouter。|图片在此设备内处理。首次使用会下载文字识别程序及语言数据；图片不会发送至 OpenRouter。|画像はこの端末で処理されます。初回は認識エンジンと言語データをダウンロードします。画像は OpenRouter に送信されません。|La imagen se procesa en este dispositivo. El motor y los datos de idioma se descargan al usarlo; la imagen no se envía a OpenRouter.|L'image est traitée sur cet appareil. Le moteur et les données linguistiques sont téléchargés à l'utilisation ; l'image n'est pas envoyée à OpenRouter.|이미지는 이 기기에서 처리됩니다. 처음 사용 시 인식 엔진과 언어 데이터를 다운로드하며 이미지는 OpenRouter로 전송하지 않습니다.|Das Bild wird auf diesem Gerät verarbeitet. Erkennung und Sprachdaten werden bei Nutzung geladen; das Bild wird nicht an OpenRouter gesendet.
Finding an address sends that address to the map provider. Review each result before saving.|搜尋地址時會把該地址傳送給地圖服務商。儲存前請核對每項結果。|搜索地址时会把该地址发送给地图服务商。保存前请核对每项结果。|住所を検索すると地図サービスに住所が送信されます。保存前に各結果を確認してください。|Al buscar una dirección se envía al proveedor de mapas. Revisa cada resultado antes de guardar.|La recherche d'une adresse l'envoie au fournisseur de cartes. Vérifiez chaque résultat avant d'enregistrer.|주소 검색 시 해당 주소가 지도 제공업체에 전송됩니다. 저장하기 전에 각 결과를 확인하세요.|Bei der Adresssuche wird die Adresse an den Kartenanbieter gesendet. Prüfe jedes Ergebnis vor dem Speichern.
Screenshot|截圖|截图|スクリーンショット|Captura|Capture|스크린샷|Screenshot
PNG, JPEG or WebP; maximum 10 MB.|PNG、JPEG 或 WebP；上限 10 MB。|PNG、JPEG 或 WebP；上限 10 MB。|PNG、JPEG、WebP、最大 10 MB。|PNG, JPEG o WebP; máximo 10 MB.|PNG, JPEG ou WebP ; 10 Mo maximum.|PNG, JPEG 또는 WebP; 최대 10 MB.|PNG, JPEG oder WebP; höchstens 10 MB.
Text language|文字語言|文字语言|文字の言語|Idioma del texto|Langue du texte|텍스트 언어|Sprache des Textes
Recognize screenshot|辨識截圖|识别截图|画像を認識|Reconocer captura|Reconnaître la capture|스크린샷 인식|Screenshot erkennen
Recognized or pasted itinerary text|辨識或貼上的行程文字|识别或粘贴的行程文字|認識または貼り付けた旅程テキスト|Texto del itinerario reconocido o pegado|Texte d'itinéraire reconnu ou collé|인식하거나 붙여넣은 일정 텍스트|Erkannter oder eingefügter Reiseplantext
Check the text, then create candidates. Unrelated text may appear; select and verify only the places you want.|請檢查文字，再建立候選項目。可能出現無關文字，請只選擇並核對需要的地點。|请检查文字，再建立候选项目。可能出现无关文字，请只选择并核对需要的地点。|テキストを確認して候補を作成してください。不要な文字も含まれるため、必要な場所だけを選んで確認してください。|Revisa el texto y crea candidatos. Puede haber texto irrelevante; selecciona y verifica solo los lugares deseados.|Vérifiez le texte puis créez des propositions. Du texte sans rapport peut apparaître ; sélectionnez et vérifiez uniquement les lieux souhaités.|텍스트를 확인하고 후보를 만드세요. 관련 없는 텍스트가 있을 수 있으니 원하는 장소만 선택하고 확인하세요.|Prüfe den Text und erstelle Vorschläge. Nicht zugehöriger Text kann erscheinen; wähle und prüfe nur gewünschte Orte.
Create candidates|建立候選項目|建立候选项目|候補を作成|Crear candidatos|Créer des propositions|후보 만들기|Vorschläge erstellen
Analyze with on-device AI|使用裝置內 AI 分析|使用设备内 AI 分析|端末内 AI で分析|Analizar con IA en el dispositivo|Analyser avec l'IA sur l'appareil|기기 내 AI로 분석|Mit Geräte-KI analysieren
On-device AI requires a compatible browser and may download a large model. It is not available on all phones.|裝置內 AI 需要相容的瀏覽器，可能下載大型模型；並非所有手機均支援。|设备内 AI 需要兼容的浏览器，可能下载大型模型；并非所有手机都支持。|端末内 AI には対応ブラウザーが必要で、大きなモデルをダウンロードする場合があります。すべてのスマートフォンでは利用できません。|La IA en el dispositivo requiere un navegador compatible y puede descargar un modelo grande. No está disponible en todos los móviles.|L'IA sur l'appareil nécessite un navigateur compatible et peut télécharger un modèle volumineux. Elle n'est pas disponible sur tous les téléphones.|기기 내 AI는 호환 브라우저가 필요하며 대용량 모델을 다운로드할 수 있습니다. 모든 휴대전화에서 사용할 수 없습니다.|Geräte-KI benötigt einen kompatiblen Browser und lädt möglicherweise ein großes Modell herunter. Sie ist nicht auf allen Smartphones verfügbar.
Enter or recognize itinerary text first.|請先輸入或辨識行程文字。|请先输入或识别行程文字。|先に旅程テキストを入力または認識してください。|Primero introduce o reconoce el texto del itinerario.|Saisissez ou reconnaissez d'abord le texte de l'itinéraire.|먼저 일정 텍스트를 입력하거나 인식하세요.|Gib zuerst Reiseplantext ein oder erkenne ihn.
The text is too long for on-device AI. Shorten it and try again.|文字太長，無法使用裝置內 AI。請縮短後再試。|文字太长，无法使用设备内 AI。请缩短后再试。|端末内 AI に対してテキストが長すぎます。短くして再試行してください。|El texto es demasiado largo para la IA local. Acórtalo e inténtalo de nuevo.|Le texte est trop long pour l'IA locale. Raccourcissez-le et réessayez.|텍스트가 기기 내 AI에 너무 깁니다. 줄인 후 다시 시도하세요.|Der Text ist für die Geräte-KI zu lang. Kürze ihn und versuche es erneut.
On-device AI is unavailable in this browser. You can still create candidates without AI.|此瀏覽器無法使用裝置內 AI，仍可使用不含 AI 的候選項目功能。|此浏览器无法使用设备内 AI，仍可使用不含 AI 的候选项目功能。|このブラウザーでは端末内 AI を利用できません。AI を使わずに候補を作成できます。|La IA local no está disponible en este navegador. Puedes crear candidatos sin IA.|L'IA locale n'est pas disponible dans ce navigateur. Vous pouvez créer des propositions sans IA.|이 브라우저에서 기기 내 AI를 사용할 수 없습니다. AI 없이 후보를 만들 수 있습니다.|Geräte-KI ist in diesem Browser nicht verfügbar. Du kannst Vorschläge ohne KI erstellen.
On-device AI may download a large model. Continue?|裝置內 AI 可能下載大型模型，是否繼續？|设备内 AI 可能下载大型模型，是否继续？|端末内 AI は大きなモデルをダウンロードする場合があります。続行しますか？|La IA local puede descargar un modelo grande. ¿Continuar?|L'IA locale peut télécharger un modèle volumineux. Continuer ?|기기 내 AI가 대용량 모델을 다운로드할 수 있습니다. 계속할까요?|Geräte-KI lädt möglicherweise ein großes Modell herunter. Fortfahren?
Preparing on-device AI and analyzing the text...|正在準備裝置內 AI 並分析文字…|正在准备设备内 AI 并分析文字…|端末内 AI を準備しテキストを分析しています…|Preparando la IA local y analizando el texto...|Préparation de l'IA locale et analyse du texte...|기기 내 AI를 준비하고 텍스트를 분석하는 중...|Geräte-KI wird vorbereitet und der Text analysiert...
AI analysis complete. Select and check every place before saving.|AI 分析完成，儲存前請選擇並核對每個地點及建議時間。|AI 分析完成，保存前请选择并核对每个地点及建议时间。|AI 分析が完了しました。保存前に各場所と提案時刻を確認してください。|Análisis completado. Selecciona y revisa cada lugar y horario antes de guardar.|Analyse terminée. Sélectionnez et vérifiez chaque lieu et horaire avant d'enregistrer.|AI 분석이 완료되었습니다. 저장하기 전에 각 장소와 제안 시간을 확인하세요.|KI-Analyse abgeschlossen. Wähle und prüfe jeden Ort und jede Zeit vor dem Speichern.
On-device AI analysis failed. Try again or create candidates without AI.|裝置內 AI 分析失敗。請重試或使用不含 AI 的候選項目功能。|设备内 AI 分析失败。请重试或使用不含 AI 的候选项目功能。|端末内 AI の分析に失敗しました。再試行するか AI を使わずに候補を作成してください。|Falló el análisis local. Inténtalo de nuevo o crea candidatos sin IA.|Échec de l'analyse locale. Réessayez ou créez des propositions sans IA.|기기 내 AI 분석에 실패했습니다. 다시 시도하거나 AI 없이 후보를 만드세요.|Die Geräte-KI-Analyse ist fehlgeschlagen. Versuche es erneut oder erstelle Vorschläge ohne KI.
Save confirmed places|儲存已確認地點|保存已确认地点|確認済みの場所を保存|Guardar lugares confirmados|Enregistrer les lieux confirmés|확인한 장소 저장|Bestätigte Orte speichern
Include this place|加入此地點|加入此地点|この場所を追加|Incluir este lugar|Inclure ce lieu|이 장소 포함|Diesen Ort aufnehmen
I checked this place. Unlocated places cannot show a route.|我已核對此地點；未定位的地點無法顯示路線。|我已核对此地点；未定位的地点无法显示路线。|この場所を確認しました。位置未設定の場所はルートを表示できません。|He comprobado este lugar. Los lugares sin ubicación no muestran una ruta.|J'ai vérifié ce lieu. Un lieu sans position ne peut pas afficher de trajet.|이 장소를 확인했습니다. 위치가 없는 장소는 경로를 표시할 수 없습니다.|Ich habe diesen Ort geprüft. Orte ohne Position zeigen keine Route.
Select at least one place.|請至少選擇一個地點。|请至少选择一个地点。|場所を一つ以上選択してください。|Selecciona al menos un lugar.|Sélectionnez au moins un lieu.|장소를 하나 이상 선택하세요.|Wähle mindestens einen Ort.
Confirm every selected place before saving.|儲存前請確認每個已選地點。|保存前请确认每个已选地点。|保存前に選択した場所をすべて確認してください。|Confirma cada lugar seleccionado antes de guardar.|Confirmez chaque lieu sélectionné avant d'enregistrer.|저장하기 전에 선택한 모든 장소를 확인하세요.|Bestätige vor dem Speichern jeden ausgewählten Ort.
Wait for address search to finish before saving.|請等候地址搜尋完成後才儲存。|请等候地址搜索完成后再保存。|住所検索が完了してから保存してください。|Espera a que termine la búsqueda antes de guardar.|Attendez la fin de la recherche avant d'enregistrer.|주소 검색이 끝난 후 저장하세요.|Warte vor dem Speichern, bis die Adresssuche abgeschlossen ist.
Enter a name for each selected place.|請為每個已選地點輸入名稱。|请为每个已选地点输入名称。|選択した場所すべてに名前を入力してください。|Introduce un nombre para cada lugar seleccionado.|Saisissez un nom pour chaque lieu sélectionné.|선택한 각 장소의 이름을 입력하세요.|Gib für jeden ausgewählten Ort einen Namen ein.
Select a day for each selected place.|請為每個已選地點選擇日期。|请为每个已选地点选择日期。|選択した場所すべての日を選択してください。|Selecciona un día para cada lugar seleccionado.|Choisissez un jour pour chaque lieu sélectionné.|선택한 각 장소의 날짜를 선택하세요.|Wähle für jeden ausgewählten Ort einen Tag.
Choose a PNG, JPEG or WebP screenshot no larger than 10 MB.|請選擇不超過 10 MB 的 PNG、JPEG 或 WebP 截圖。|请选择不超过 10 MB 的 PNG、JPEG 或 WebP 截图。|10 MB 以下の PNG、JPEG、WebP 画像を選択してください。|Elige una captura PNG, JPEG o WebP de hasta 10 MB.|Choisissez une capture PNG, JPEG ou WebP de 10 Mo maximum.|10 MB 이하의 PNG, JPEG 또는 WebP 이미지를 선택하세요.|Wähle einen PNG-, JPEG- oder WebP-Screenshot bis 10 MB.
Choose a valid text language.|請選擇有效的文字語言。|请选择有效的文字语言。|有効な文字の言語を選択してください。|Elige un idioma válido.|Choisissez une langue valide.|올바른 텍스트 언어를 선택하세요.|Wähle eine gültige Textsprache.
Replace the existing recognized text?|取代現有的辨識文字？|替换现有的识别文字？|現在の認識テキストを置き換えますか？|¿Sustituir el texto reconocido?|Remplacer le texte reconnu ?|기존 인식 텍스트를 바꿀까요?|Den erkannten Text ersetzen?
Downloading the recognition engine and reading the image...|正在下載辨識程式並讀取圖片…|正在下载识别程序并读取图片…|認識エンジンをダウンロードし画像を読み取っています…|Descargando el motor y leyendo la imagen...|Téléchargement du moteur et lecture de l'image...|인식 엔진을 다운로드하고 이미지를 읽는 중...|Erkennung wird geladen und das Bild gelesen...
Text recognized. Check it before creating candidates.|已辨識文字，請核對後建立候選項目。|已识别文字，请核对后建立候选项目。|文字を認識しました。確認してから候補を作成してください。|Texto reconocido. Revísalo antes de crear candidatos.|Texte reconnu. Vérifiez-le avant de créer des propositions.|텍스트를 인식했습니다. 후보를 만들기 전에 확인하세요.|Text erkannt. Prüfe ihn vor dem Erstellen der Vorschläge.
Screenshot recognition failed. Check your connection, language and image, then try again.|截圖辨識失敗。請檢查網絡、語言和圖片後重試。|截图识别失败。请检查网络、语言和图片后重试。|画像の認識に失敗しました。接続、言語、画像を確認して再試行してください。|Falló el reconocimiento. Comprueba conexión, idioma e imagen y vuelve a intentarlo.|Échec de la reconnaissance. Vérifiez la connexion, la langue et l'image puis réessayez.|인식에 실패했습니다. 연결, 언어, 이미지를 확인하고 다시 시도하세요.|Erkennung fehlgeschlagen. Prüfe Verbindung, Sprache und Bild und versuche es erneut.
No candidate places found. Edit the text and try again.|找不到候選地點，請修改文字後重試。|找不到候选地点，请修改文字后重试。|候補が見つかりません。テキストを編集して再試行してください。|No se encontraron candidatos. Edita el texto y vuelve a intentarlo.|Aucune proposition trouvée. Modifiez le texte et réessayez.|후보 장소가 없습니다. 텍스트를 수정하고 다시 시도하세요.|Keine Ortsvorschläge gefunden. Bearbeite den Text und versuche es erneut.
Too many lines. Crop the screenshot or shorten the text to 100 lines.|行數過多。請裁剪截圖或將文字縮短至 100 行。|行数过多。请裁剪截图或将文字缩短至 100 行。|行が多すぎます。画像を切り取るかテキストを 100 行以内にしてください。|Demasiadas líneas. Recorta la captura o reduce el texto a 100 líneas.|Trop de lignes. Recadrez la capture ou limitez le texte à 100 lignes.|줄이 너무 많습니다. 이미지를 자르거나 텍스트를 100줄로 줄이세요.|Zu viele Zeilen. Schneide das Bild zu oder kürze den Text auf 100 Zeilen.
Replace the existing candidates?|取代現有候選項目？|替换现有候选项目？|現在の候補を置き換えますか？|¿Sustituir los candidatos actuales?|Remplacer les propositions actuelles ?|기존 후보를 바꿀까요?|Die vorhandenen Vorschläge ersetzen?
Select and check each place before saving.|儲存前請選擇並核對每個地點。|保存前请选择并核对每个地点。|保存前に各場所を選択して確認してください。|Selecciona y revisa cada lugar antes de guardar.|Sélectionnez et vérifiez chaque lieu avant d'enregistrer.|저장하기 전에 각 장소를 선택하고 확인하세요.|Wähle und prüfe jeden Ort vor dem Speichern.
Text changed. Recreate candidates before saving.|文字已更改，儲存前請重新建立候選項目。|文字已更改，保存前请重新建立候选项目。|テキストが変更されました。保存前に候補を作り直してください。|El texto cambió. Vuelve a crear los candidatos antes de guardar.|Le texte a changé. Recréez les propositions avant d'enregistrer.|텍스트가 변경되었습니다. 저장하기 전에 후보를 다시 만드세요.|Der Text wurde geändert. Erstelle die Vorschläge vor dem Speichern erneut.
The trip changed. Reopen the importer and check your places again.|行程已更改。請重新開啟匯入並再次核對地點。|行程已更改。请重新打开导入并再次核对地点。|旅行が変更されました。読み込み画面を開き直して場所を確認してください。|El viaje cambió. Abre de nuevo el importador y revisa los lugares.|Le voyage a changé. Rouvrez l'importation et vérifiez les lieux.|여행이 변경되었습니다. 가져오기를 다시 열고 장소를 확인하세요.|Die Reise wurde geändert. Öffne den Import erneut und prüfe die Orte.
`;
    const dictionary = new Map();
    for (const row of rows.trim().split('\n')) {
        const values = row.split('|');
        if (values.length !== languages.length) throw new Error('Invalid translation row: ' + values[0]);
        dictionary.set(values[0], values);
    }

    const storageKey = 'etravel-language';
    const selector = document.getElementById('languageSelect');
    const status = document.getElementById('languageStatus');
    const textBindings = [];
    const attributeBindings = [];
    const dynamicBindings = new Map();
    let language = 'en';
    let storageError = false;

    function preferredLanguage(value) {
        const tag = String(value || '').toLowerCase();
        if (tag.startsWith('zh')) {
            if (tag.includes('hans')) return 'zh-Hans';
            return /hant|tw|hk|mo/.test(tag) ? 'zh-Hant' : 'zh-Hans';
        }
        return languages.find(item => item.toLowerCase() === tag.split('-')[0]) || 'en';
    }
    try {
        const saved = localStorage.getItem(storageKey);
        language = languages.includes(saved) ? saved : preferredLanguage(navigator.language);
    } catch (error) {
        console.error('Could not read the language preference:', error);
        language = preferredLanguage(navigator.language);
        storageError = true;
    }

    function t(key) {
        const row = dictionary.get(key);
        return row ? row[languages.indexOf(language)] : key;
    }
    function format(key, values) {
        return t(key).replace(/\{([a-zA-Z]+)\}/g, (match, name) =>
            values && Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match);
    }
    function setText(element, key, values) {
        dynamicBindings.set(element, { key, values });
        element.textContent = format(key, values);
    }
    function bindText(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.parentElement.closest('script, style, #languageSelect')) continue;
            const match = node.data.match(/^(\s*)(.*?)(\s*)$/s);
            if (match && dictionary.has(match[2])) textBindings.push({ node, key: match[2], before: match[1], after: match[3] });
        }
        for (const element of root.querySelectorAll('[title], [aria-label], [placeholder]')) {
            for (const attr of ['title', 'aria-label', 'placeholder']) {
                const key = element.getAttribute(attr);
                if (dictionary.has(key)) attributeBindings.push({ element, attr, key });
            }
        }
    }
    function apply() {
        document.documentElement.lang = language;
        selector.value = language;
        for (const binding of textBindings) {
            if (binding.node.isConnected) binding.node.data = binding.before + t(binding.key) + binding.after;
        }
        for (const binding of attributeBindings) {
            if (binding.element.isConnected) binding.element.setAttribute(binding.attr, t(binding.key));
        }
        for (const [element, binding] of dynamicBindings) {
            if (element.isConnected) element.textContent = format(binding.key, binding.values);
        }
        if (storageError) status.textContent = t('Could not save your language preference in this browser.');
        window.dispatchEvent(new CustomEvent('travel-language-change', { detail: { language } }));
    }
    bindText(document.body);
    apply();
    selector.addEventListener('change', () => {
        if (!languages.includes(selector.value)) return;
        language = selector.value;
        try {
            localStorage.setItem(storageKey, language);
            storageError = false;
            status.textContent = '';
        } catch (error) {
            console.error('Could not save the language preference:', error);
            storageError = true;
        }
        apply();
    });
    window.TravelI18n = { t, setText, getLanguage: () => language };
}());
