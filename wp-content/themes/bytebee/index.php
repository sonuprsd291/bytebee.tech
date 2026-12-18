<?php get_header(); ?>
<div class="wrap">
	<header class="archive-head">
		<?php if ( is_search() ) : ?>
			<span class="eyebrow"><?php esc_html_e( 'Search', 'bytebee' ); ?></span>
			<h1><?php printf( esc_html__( 'Results for “%s”', 'bytebee' ), esc_html( get_search_query() ) ); ?></h1>
			<?php get_search_form(); ?>
		<?php elseif ( is_archive() ) : ?>
			<span class="eyebrow"><?php echo is_category() ? esc_html__( 'Topic', 'bytebee' ) : esc_html__( 'Archive', 'bytebee' ); ?></span>
			<h1><?php echo esc_html( wp_strip_all_tags( get_the_archive_title() ) ); ?></h1>
			<?php the_archive_description( '<p>', '</p>' ); ?>
		<?php else : ?>
			<span class="eyebrow"><?php esc_html_e( 'Latest', 'bytebee' ); ?></span>
			<h1><?php esc_html_e( 'All stories', 'bytebee' ); ?></h1>
		<?php endif; ?>
	</header>

	<?php
	if ( is_category() ) {
		$kids = get_categories( array( 'parent' => get_queried_object_id(), 'hide_empty' => false ) );
		if ( $kids ) {
			echo '<nav class="pills" style="margin-top:18px">';
			foreach ( $kids as $k ) {
				printf( '<a href="%s">%s</a>', esc_url( get_category_link( $k ) ), esc_html( $k->name ) );
			}
			echo '</nav>';
		}
	}
	?>

	<section class="section" style="border:0">
		<?php if ( have_posts() ) : ?>
			<div class="grid">
				<?php
				while ( have_posts() ) {
					the_post();
					get_template_part( 'template-parts/card' );
				}
				?>
			</div>
			<?php
			the_posts_pagination( array( 'mid_size' => 1, 'prev_text' => '←', 'next_text' => '→', 'class' => 'pagination' ) );
			?>
		<?php else : ?>
			<p class="empty"><?php echo is_search() ? esc_html__( 'Nothing matched. Try different words.', 'bytebee' ) : esc_html__( 'No stories here yet. Check back soon.', 'bytebee' ); ?></p>
		<?php endif; ?>
	</section>
</div>
<?php
get_footer();
