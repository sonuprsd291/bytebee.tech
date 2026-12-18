<?php
/**
 * /gadgets/ page: renders the list in inc/gadgets.php.
 * Any text written in the page editor shows above the grid.
 */
get_header();
$gadgets = require get_template_directory() . '/inc/gadgets.php';
?>
<div class="wrap page-content">
	<header class="archive-head">
		<span class="eyebrow"><?php esc_html_e( 'Shop our picks', 'bytebee' ); ?></span>
		<h1><?php esc_html_e( 'Links to the coolest gadgets', 'bytebee' ); ?></h1>
		<p><?php esc_html_e( 'Everything we have featured on ByteBee, in one place. Prices change often, so check the store for the latest.', 'bytebee' ); ?></p>
	</header>
	<?php
	while ( have_posts() ) {
		the_post();
		$content = get_post_field( 'post_content' );
		// Only show editor text that isn't leftover page-builder markup.
		if ( $content && false === strpos( $content, 'elementor' ) && ! get_post_meta( get_the_ID(), '_elementor_edit_mode', true ) ) {
			echo '<div class="prose" style="margin:24px 0 0">';
			the_content();
			echo '</div>';
		}
	}
	?>
	<section class="section" style="border:0">
		<?php bytebee_gadget_grid( $gadgets ); ?>
		<p class="disclosure"><?php esc_html_e( 'Some of these are affiliate links. If you buy through them we may earn a small commission, at no extra cost to you.', 'bytebee' ); ?></p>
	</section>
</div>
<?php
get_footer();
