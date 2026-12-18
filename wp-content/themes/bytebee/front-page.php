<?php
get_header();

$shown  = array();
$latest = new WP_Query( array( 'posts_per_page' => 4, 'ignore_sticky_posts' => false, 'no_found_rows' => true ) );
?>
<section class="hero wrap">
	<div class="hero-intro">
		<span class="eyebrow"><?php esc_html_e( 'Gadgets · Reviews · Deals', 'bytebee' ); ?></span>
		<?php
		$headline = bytebee_mod( 'bytebee_hero_title', 'The go-to destination for gadget news' );
		$words    = explode( ' ', $headline );
		$last     = array_pop( $words );
		?>
		<h1><?php echo esc_html( implode( ' ', $words ) ); ?> <span><?php echo esc_html( $last ); ?></span></h1>
		<p><?php echo esc_html( bytebee_mod( 'bytebee_hero_text', '' ) ); ?></p>
	</div>

	<?php if ( $latest->have_posts() ) : ?>
		<div class="hero-grid">
			<?php
			$latest->the_post();
			$shown[] = get_the_ID();
			get_template_part( 'template-parts/card', null, array( 'variant' => 'lead' ) );
			?>
			<div class="hero-side">
				<?php
				while ( $latest->have_posts() ) {
					$latest->the_post();
					$shown[] = get_the_ID();
					get_template_part( 'template-parts/card', null, array( 'variant' => 'row' ) );
				}
				?>
			</div>
		</div>
	<?php else : ?>
		<p class="empty"><?php esc_html_e( 'No stories yet.', 'bytebee' ); ?></p>
	<?php endif; wp_reset_postdata(); ?>
</section>

<?php
$cats = get_categories( array( 'parent' => 0, 'hide_empty' => false, 'exclude' => (int) get_option( 'default_category' ) ) );
if ( $cats ) :
	?>
	<section class="section wrap">
		<div class="section-head"><h2><?php esc_html_e( 'Browse topics', 'bytebee' ); ?></h2></div>
		<nav class="pills" aria-label="<?php esc_attr_e( 'Topics', 'bytebee' ); ?>">
			<?php
			foreach ( get_categories( array( 'hide_empty' => false, 'exclude' => (int) get_option( 'default_category' ) ) ) as $c ) {
				printf( '<a href="%s">%s</a>', esc_url( get_category_link( $c ) ), esc_html( $c->name ) );
			}
			?>
		</nav>
	</section>
<?php endif; ?>

<?php
$more = new WP_Query( array( 'posts_per_page' => 6, 'post__not_in' => $shown, 'no_found_rows' => true, 'ignore_sticky_posts' => true ) );
if ( $more->have_posts() ) :
	$blog = get_option( 'page_for_posts' );
	?>
	<section class="section wrap">
		<div class="section-head">
			<h2><?php esc_html_e( 'More stories', 'bytebee' ); ?></h2>
			<?php if ( $blog ) : ?><a href="<?php echo esc_url( get_permalink( $blog ) ); ?>"><?php esc_html_e( 'All stories →', 'bytebee' ); ?></a><?php endif; ?>
		</div>
		<div class="grid">
			<?php
			while ( $more->have_posts() ) {
				$more->the_post();
				get_template_part( 'template-parts/card' );
			}
			wp_reset_postdata();
			?>
		</div>
	</section>
<?php endif; ?>

<?php
$gadgets = require get_template_directory() . '/inc/gadgets.php';
$page    = get_page_by_path( 'gadgets' );
if ( $gadgets ) :
	?>
	<section class="section wrap">
		<div class="section-head">
			<h2><?php esc_html_e( 'Gadget picks', 'bytebee' ); ?></h2>
			<?php if ( $page ) : ?><a href="<?php echo esc_url( get_permalink( $page ) ); ?>"><?php esc_html_e( 'See all picks →', 'bytebee' ); ?></a><?php endif; ?>
		</div>
		<?php bytebee_gadget_grid( array_slice( $gadgets, 0, 8 ) ); ?>
	</section>
<?php endif; ?>

<?php
get_footer();
