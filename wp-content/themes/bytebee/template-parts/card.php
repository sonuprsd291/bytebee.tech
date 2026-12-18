<?php
/**
 * Post card. Pass array( 'variant' => 'lead'|'row'|'' ) via get_template_part args.
 */
$variant = isset( $args['variant'] ) ? $args['variant'] : '';
$cat     = bytebee_primary_category();
$size    = 'lead' === $variant ? 'bytebee-lead' : 'bytebee-card';
?>
<article <?php post_class( 'card' . ( $variant ? ' card--' . $variant : '' ) ); ?>>
	<a class="card-media" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true">
		<?php
		if ( has_post_thumbnail() ) {
			the_post_thumbnail( $size, array( 'loading' => 'lead' === $variant ? 'eager' : 'lazy', 'alt' => '' ) );
		}
		if ( $cat && 'row' !== $variant ) {
			echo '<span class="chip">' . esc_html( $cat->name ) . '</span>';
		}
		?>
	</a>
	<div>
		<h3 class="card-title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
		<?php if ( 'row' !== $variant ) : ?>
			<p class="card-excerpt"><?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?></p>
		<?php endif; ?>
		<?php bytebee_meta(); ?>
	</div>
</article>
