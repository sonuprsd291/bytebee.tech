<?php
/** ByteBee Studio: the page. Signed-out visitors get only the sign-in form. */
define( 'BB_STUDIO', 1 );
require __DIR__ . '/inc.php';
$in   = studio_allowed();
$me   = wp_get_current_user();
$v    = function ( $f ) { return $f . '?v=' . filemtime( __DIR__ . '/' . $f ); };
$boot = $in ? array(
	'name' => $me->display_name, 'nonce' => wp_create_nonce( 'bb_studio' ), 'items' => studio_items(),
	'articles' => studio_articles(), 'topics' => studio_topics(), 'goals' => studio_goals(), 'gear' => studio_gear(), 'recent' => studio_recent(),
) : null;
header( 'Content-Type: text/html; charset=utf-8' );
?><!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>ByteBee Studio</title>
<link rel="manifest" href="manifest.json">
<link rel="icon" href="assets/icon-192.png">
<link rel="apple-touch-icon" href="assets/icon-180.png">
<meta name="theme-color" content="#0c0c0d">
<link rel="preload" href="assets/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?php echo esc_attr( $v( 'app.css' ) ); ?>">
</head>
<body class="<?php echo $in ? 'in' : 'out'; ?>">
<?php if ( $in ) : ?>
<div id="app"></div>
<noscript>ByteBee Studio needs JavaScript.</noscript>
<script type="application/json" id="boot"><?php echo wp_json_encode( $boot, JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>
<?php else : ?>
<main class="login">
	<p class="brand"><span>Byte</span>Bee <b>Studio</b></p>
	<h1>Plan it, film it, post it.</h1>
	<form id="login">
<?php $no = isset( $_GET['no'] ) ? $_GET['no'] : ( $me->exists() ? 'account' : '' ); ?>
		<?php if ( 'account' === $no ) : ?><p class="err">That account cannot open the Studio. Use the Google account that manages bytebee.tech.</p><?php endif; ?>
		<?php if ( 'pass' === $no ) : ?><p class="err">That sign-in took too long. Please try again.</p><?php endif; ?>
		<a class="btn bee" href="go.php">Sign in with Google</a>
		<p class="hint">Opens the bytebee.tech login page. Choose your Google account there and you come straight back.</p>
		<details><summary>Use a password instead</summary><div>
		<label>WordPress username or email<input name="user" autocomplete="username" autocapitalize="none" required></label>
		<label>Password<input name="pass" type="password" autocomplete="current-password" required></label>
		<p class="err" role="alert" hidden></p>
		<button class="btn">Sign in</button>
		<p class="hint"><a href="<?php echo esc_url( site_url( 'wp-login.php?action=lostpassword' ) ); ?>">Forgot password?</a></p>
		</div></details>
	</form>
</main>
<?php endif; ?>
<?php foreach ( $in ? array( 'review.js', 'library.js', 'thumb.js', 'app.js' ) : array( 'login.js' ) as $f ) : ?><script src="<?php echo esc_attr( $v( $f ) ); ?>"></script>
<?php endforeach; ?>
</body>
</html>
