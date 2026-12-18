<?php get_header(); ?>
<header class="on-dark arch-head" style="padding-block:clamp(56px,10vw,120px)">
	<div class="wrap enter">
		<span class="kicker">404</span>
		<h1><?php esc_html_e( 'This page buzzed off', 'bytebee' ); ?></h1>
		<p><?php esc_html_e( 'The link may be old or mistyped. Search for what you wanted, or start from the latest stories.', 'bytebee' ); ?></p>
		<?php get_search_form(); ?>
		<p style="margin-top:20px"><a class="btn btn-bee" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Go to the homepage', 'bytebee' ); ?></a></p>
	</div>
</header>
<?php
get_footer();
