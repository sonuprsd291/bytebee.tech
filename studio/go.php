<?php
/**
 * ByteBee Studio: sign in through the website's own login page, which has Google.
 *
 * 1. studio.bytebee.tech/go.php  puts a random secret in this browser and sends it to bytebee.tech/studio/go.php.
 * 2. bytebee.tech/studio/go.php  asks for the WordPress login if needed, then makes a one-minute, single-use pass.
 * 3. studio.bytebee.tech/go.php  accepts the pass only from the browser that holds the secret.
 */
define( 'BB_STUDIO', 1 );
require __DIR__ . '/inc.php';

const STUDIO_URL    = 'https://studio.bytebee.tech/';
const STUDIO_COOKIE = 'bb_studio_go';

function studio_cookie( $value, $age ) {
	setcookie( STUDIO_COOKIE, $value, array( 'expires' => time() + $age, 'path' => '/', 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' ) );
}
function studio_to( $url ) { wp_redirect( $url, 302 ); exit; }
function studio_arg( $k ) { return isset( $_GET[ $k ] ) && is_string( $_GET[ $k ] ) && preg_match( '/^[a-f0-9]{64}$/', $_GET[ $k ] ) ? $_GET[ $k ] : ''; }

$host = strtolower( isset( $_SERVER['HTTP_HOST'] ) ? $_SERVER['HTTP_HOST'] : '' );
$main = site_url( '/studio/go.php' );

if ( preg_replace( '#^https?://|/$#', '', STUDIO_URL ) !== $host ) {
	/* Step 2, on bytebee.tech. */
	$s = studio_arg( 's' );
	if ( ! $s ) { studio_to( STUDIO_URL ); }
	if ( ! is_user_logged_in() ) { studio_to( wp_login_url( $main . '?s=' . $s ) ); }
	if ( ! studio_allowed() ) { studio_to( STUDIO_URL . '?no=account' ); }
	$pass = bin2hex( random_bytes( 32 ) );
	set_transient( 'studio_pass_' . hash( 'sha256', $pass ), array( 'user' => get_current_user_id(), 's' => $s ), MINUTE_IN_SECONDS );
	studio_to( STUDIO_URL . 'go.php?pass=' . $pass );
}

if ( ! isset( $_GET['pass'] ) ) {
	/* Step 1. */
	$secret = bin2hex( random_bytes( 32 ) );
	studio_cookie( $secret, 30 * MINUTE_IN_SECONDS );
	studio_to( $main . '?s=' . hash( 'sha256', $secret ) );
}

/* Step 3. */
$key    = 'studio_pass_' . hash( 'sha256', studio_arg( 'pass' ) );
$pass   = get_transient( $key );
$secret = isset( $_COOKIE[ STUDIO_COOKIE ] ) ? (string) $_COOKIE[ STUDIO_COOKIE ] : '';
delete_transient( $key );
studio_cookie( '', -DAY_IN_SECONDS );
if ( ! is_array( $pass ) || ! hash_equals( $pass['s'], hash( 'sha256', $secret ) ) ) { studio_to( STUDIO_URL . '?no=pass' ); }
$user = get_userdata( $pass['user'] );
if ( ! studio_allowed( $user ) ) { studio_to( STUDIO_URL . '?no=account' ); }
wp_set_auth_cookie( $user->ID, true, is_ssl() );
studio_to( STUDIO_URL );
