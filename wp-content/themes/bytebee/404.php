<?php get_header(); ?>
<div class="wrap page-content">
	<header class="archive-head">
		<span class="eyebrow">404</span>
		<h1><?php esc_html_e( 'That page has wandered off', 'bytebee' ); ?></h1>
		<p><?php esc_html_e( 'Try a search, or head back to the latest stories.', 'bytebee' ); ?></p>
	</header>
	<div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;align-items:center">
		<?php get_search_form(); ?>
		<a class="btn" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Back to home', 'bytebee' ); ?></a>
	</div>
</div>
<?php
get_footer();
