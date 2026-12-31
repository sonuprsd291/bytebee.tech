<?php
/** /gadgets/: every pick from inc/gadgets.php. */
get_header();
$gadgets = require get_template_directory() . '/inc/gadgets.php';
?>
<header class="on-dark arch-head">
	<div class="wrap enter">
		<span class="kicker"><?php esc_html_e( 'Shop our picks', 'bytebee' ); ?></span>
		<h1><?php esc_html_e( 'Coolest gadgets', 'bytebee' ); ?></h1>
		<p><?php printf( esc_html__( '%d gadgets we have featured, with links to buy. Prices change often, so check the store before you order.', 'bytebee' ), count( $gadgets ) ); ?></p>
	</div>
</header>
<section class="section">
	<div class="wrap">
		<div class="gadget-grid"><?php bytebee_gadget_cards( $gadgets, 4 ); ?></div>
		<?php $follow = bytebee_follow_buttons(); if ( $follow ) : ?>
			<aside class="follow-box" style="margin-top:40px">
				<div><strong><?php esc_html_e( 'See these gadgets in action', 'bytebee' ); ?></strong><p><?php printf( esc_html__( 'We test new finds on camera every week. Follow %s.', 'bytebee' ), esc_html( bytebee_handle() ) ); ?></p></div>
				<div class="actions"><?php echo $follow; // phpcs:ignore ?></div>
			</aside>
		<?php endif; ?>
		<p class="disclosure"><?php esc_html_e( 'Some of these are affiliate links. If you buy through them we may earn a small commission, at no extra cost to you.', 'bytebee' ); ?></p>
	</div>
</section>
<?php
get_footer();
