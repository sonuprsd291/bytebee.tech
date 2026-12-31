<?php
$variant = isset( $args['variant'] ) ? $args['variant'] : '';
?>
<article <?php post_class( 'card' . ( $variant ? ' card--' . $variant : '' ) ); ?>>
	<a class="card-media" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true">
		<?php if ( has_post_thumbnail() ) { echo 'wide' === $variant ? get_the_post_thumbnail( null, 'bytebee-lead', array( 'loading' => 'lazy', 'alt' => '' ) ) : bytebee_card_picture(); } ?>
	</a>
	<div class="card-text" style="display:flex;flex-direction:column;gap:10px">
		<?php echo bytebee_kicker(); // phpcs:ignore ?>
		<h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
		<p><?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?></p>
		<div class="meta"><?php echo bytebee_when(); // phpcs:ignore ?><span class="time">· <?php echo esc_html( sprintf( __( '%d min read', 'bytebee' ), bytebee_reading_time() ) ); ?></span></div>
	</div>
</article>
