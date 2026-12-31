<?php
get_header();

$top   = new WP_Query( array( 'posts_per_page' => 5, 'no_found_rows' => true ) );
$shown = wp_list_pluck( $top->posts, 'ID' );
?>
<section class="on-dark top">
	<div class="wrap">
		<h1 class="screen-reader-text"><?php echo esc_html( bytebee_mod( 'bytebee_hero_title', __( 'ByteBee: phone launches, India prices and tech guides', 'bytebee' ) ) ); ?></h1>
		<?php if ( $top->have_posts() ) : ?>
			<div class="top-grid enter">
				<?php $top->the_post(); ?>
				<a class="lead" href="<?php the_permalink(); ?>">
					<?php if ( has_post_thumbnail() ) { echo bytebee_lead_picture(); } // phpcs:ignore ?>
					<span class="badge"><?php esc_html_e( 'Top story', 'bytebee' ); ?></span>
					<div class="lead-body">
						<?php echo bytebee_kicker(); // phpcs:ignore ?>
						<h2><?php the_title(); ?></h2>
						<p><?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt() ), 26, '…' ) ); ?></p>
						<?php echo bytebee_when(); // phpcs:ignore ?>
					</div>
				</a>
				<div class="latest-list">
					<h3 class="label"><?php esc_html_e( 'Latest', 'bytebee' ); ?></h3>
					<?php
					$n = 1;
					while ( $top->have_posts() ) :
						$top->the_post();
						?>
						<a class="li" href="<?php the_permalink(); ?>">
							<span class="n" aria-hidden="true"><?php echo esc_html( str_pad( (string) $n++, 2, '0', STR_PAD_LEFT ) ); ?></span>
							<span>
								<?php echo bytebee_kicker(); // phpcs:ignore ?>
								<h4><?php the_title(); ?></h4>
								<?php echo bytebee_when(); // phpcs:ignore ?>
							</span>
							<span class="thumb"><?php if ( has_post_thumbnail() ) { echo bytebee_clean_thumbnail( 'thumbnail', array( 'alt' => '', 'loading' => 'eager' ) ); } ?></span>
						</a>
					<?php endwhile; ?>
				</div>
			</div>
		<?php else : ?>
			<p class="empty"><?php esc_html_e( 'The first stories are on their way.', 'bytebee' ); ?></p>
		<?php endif; wp_reset_postdata(); ?>
	</div>
</section>

<?php
$stories = new WP_Query( array( 'posts_per_page' => 9, 'post__not_in' => $shown, 'no_found_rows' => true, 'ignore_sticky_posts' => true ) );
$shown = array_merge( $shown, wp_list_pluck( $stories->posts, 'ID' ) );
if ( $stories->have_posts() ) :
	?>
	<section class="section">
		<div class="wrap">
			<div class="sec-head"><h2><span class="hex" aria-hidden="true"></span><?php esc_html_e( 'More stories', 'bytebee' ); ?></h2></div>
			<div class="grid grid-3">
				<?php
				while ( $stories->have_posts() ) {
					$stories->the_post();
					get_template_part( 'template-parts/card' );
				}
				wp_reset_postdata();
				?>
			</div>
		</div>
	</section>
<?php endif; ?>

<?php
$review = new WP_Query( array( 'posts_per_page' => 1, 'category_name' => 'reviews', 'post__not_in' => $shown, 'no_found_rows' => true ) );
if ( ! $review->have_posts() ) {
	$review = new WP_Query( array( 'posts_per_page' => 1, 's' => 'review', 'no_found_rows' => true ) );
}
if ( $review->have_posts() ) :
	?>
	<section class="section">
		<div class="wrap">
			<div class="sec-head">
				<h2><span class="hex" aria-hidden="true"></span><?php esc_html_e( 'Reviews and buying guides', 'bytebee' ); ?></h2>
				<?php $rc = get_category_by_slug( 'reviews' ); if ( $rc ) : ?><a class="link-arrow" href="<?php echo esc_url( get_category_link( $rc ) ); ?>"><?php esc_html_e( 'All reviews', 'bytebee' ); ?> <?php echo bytebee_icon( 'arrow' ); // phpcs:ignore ?></a><?php endif; ?>
			</div>
			<?php
			$review->the_post();
			get_template_part( 'template-parts/card', null, array( 'variant' => 'wide' ) );
			wp_reset_postdata();
			?>
		</div>
	</section>
<?php endif; ?>

<?php
$gadgets = require get_template_directory() . '/inc/gadgets.php';
$gpage   = get_page_by_path( 'gadgets' );
if ( $gadgets ) :
	?>
	<section class="section picks">
		<div class="wrap">
			<div class="sec-head">
				<h2><?php esc_html_e( 'Bee’s gadget picks', 'bytebee' ); ?></h2>
				<?php if ( $gpage ) : ?><a class="link-arrow" href="<?php echo esc_url( get_permalink( $gpage ) ); ?>"><?php printf( esc_html__( 'All %d picks', 'bytebee' ), count( $gadgets ) ); ?> <?php echo bytebee_icon( 'arrow' ); // phpcs:ignore ?></a><?php endif; ?>
			</div>
			<p class="lede"><?php esc_html_e( 'Useful gadgets we have featured, from ₹159 desk fixes to home-theatre upgrades.', 'bytebee' ); ?></p>
			<div class="rail"><?php bytebee_gadget_cards( array_slice( $gadgets, 0, 10 ) ); ?></div>
		</div>
	</section>
<?php endif; ?>

<?php bytebee_social_glimpse(); ?>

<section class="section" style="padding-bottom:0">
	<div class="wrap">
		<div class="sec-head">
			<h2><span class="hex" aria-hidden="true"></span><?php esc_html_e( 'Our apps', 'bytebee' ); ?></h2>
			<?php $apage = get_page_by_path( 'apps' ); if ( $apage ) : ?><a class="link-arrow" href="<?php echo esc_url( get_permalink( $apage ) ); ?>"><?php esc_html_e( 'About both apps', 'bytebee' ); ?> <?php echo bytebee_icon( 'arrow' ); // phpcs:ignore ?></a><?php endif; ?>
		</div>
		<?php echo bytebee_app_boxes(); // phpcs:ignore ?>
	</div>
</section>

<section class="section">
	<div class="wrap">
		<div class="sec-head"><h2><span class="hex" aria-hidden="true"></span><?php esc_html_e( 'Explore topics', 'bytebee' ); ?></h2></div>
		<nav class="topics" aria-label="<?php esc_attr_e( 'Topics', 'bytebee' ); ?>">
			<?php
			foreach ( get_categories( array( 'hide_empty' => false, 'exclude' => (int) get_option( 'default_category' ) ) ) as $c ) {
				$slug = $c->slug;
				if ( $c->parent ) {
					$slug .= ' cat-' . get_category( $c->parent )->slug;
				}
				printf(
					'<a class="topic cat-%1$s" href="%2$s">%3$s<span><strong>%4$s</strong><small>%5$s</small></span></a>',
					esc_attr( $slug ),
					esc_url( get_category_link( $c ) ),
					bytebee_topic_icon( $c->slug ), // phpcs:ignore
					esc_html( $c->name ),
					esc_html( $c->category_count ? sprintf( _n( '%d story', '%d stories', $c->category_count, 'bytebee' ), $c->category_count ) : __( 'Coming soon', 'bytebee' ) )
				);
			}
			?>
		</nav>
	</div>
</section>



<?php
get_footer();
