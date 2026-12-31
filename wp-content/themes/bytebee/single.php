<?php
get_header();
while ( have_posts() ) :
	the_post();
	ob_start();
	the_content();
	wp_link_pages();
	$content = ob_get_clean();
	$toc     = $GLOBALS['bytebee_toc'];
	$u       = rawurlencode( get_permalink() );
	$t       = rawurlencode( wp_strip_all_tags( get_the_title() ) );
	?>
	<article <?php post_class(); ?>>
		<div class="a-top<?php echo has_post_thumbnail() ? ' has-pic' : ''; ?>">
		<header class="on-dark a-head">
			<div class="wrap">
				<div class="inner enter">
					<?php echo function_exists( 'bytebee_breadcrumb_nav' ) ? bytebee_breadcrumb_nav() : bytebee_kicker(); // phpcs:ignore ?>
					<h1><?php the_title(); ?></h1>
					<?php if ( has_excerpt() ) : ?><p class="dek"><?php echo esc_html( get_the_excerpt() ); ?></p><?php endif; ?>
					<div class="byline">
						<?php echo get_avatar( get_the_author_meta( 'ID' ), 40, '', '' ); ?>
						<span><?php esc_html_e( 'By', 'bytebee' ); ?> <?php $about = get_page_by_path( 'about' ); ?><strong><?php if ( $about ) : ?><a href="<?php echo esc_url( get_permalink( $about ) ); ?>" rel="author"><?php the_author(); ?></a><?php else : the_author(); endif; ?></strong></span>
						<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date( 'j F Y' ) ); ?></time>
						<span><?php echo esc_html( sprintf( __( '%d min read', 'bytebee' ), bytebee_reading_time() ) ); ?></span>
					</div>
				</div>
			</div>
		</header>

		<?php if ( has_post_thumbnail() ) : ?>
			<div class="a-hero">
				<div class="wrap"><?php the_post_thumbnail( 'full', array( 'loading' => 'eager', 'fetchpriority' => 'high', 'alt' => (string) get_post_meta( get_post_thumbnail_id(), '_wp_attachment_image_alt', true ), 'sizes' => '(max-width: 1100px) 100vw, 640px' ) ); ?>
				<?php $caption = wp_get_attachment_caption( get_post_thumbnail_id() ); if ( $caption ) : ?><p class="wrap-caption"><?php echo wp_kses_post( $caption ); ?></p><?php endif; ?>
				</div>
			</div>
		<?php endif; ?>
		</div>

		<div class="wrap a-body">
			<aside class="a-aside">
				<?php if ( count( $toc ) > 1 ) : ?>
					<nav aria-label="<?php esc_attr_e( 'In this story', 'bytebee' ); ?>">
						<h2><?php esc_html_e( 'In this story', 'bytebee' ); ?></h2>
						<ol class="toc">
							<?php foreach ( $toc as $item ) { printf( '<li><a href="#%s">%s</a></li>', esc_attr( $item[0] ), esc_html( $item[1] ) ); } ?>
						</ol>
					</nav>
				<?php endif; ?>
				<div>
					<h2><?php esc_html_e( 'Share', 'bytebee' ); ?></h2>
					<div class="share">
						<a href="https://wa.me/?text=<?php echo $t . '%20' . $u; // phpcs:ignore ?>" target="_blank" rel="noopener" aria-label="WhatsApp"><?php echo bytebee_icon( 'whatsapp' ); // phpcs:ignore ?></a>
						<a href="https://twitter.com/intent/tweet?url=<?php echo $u; ?>&amp;text=<?php echo $t; // phpcs:ignore ?>" target="_blank" rel="noopener" aria-label="X"><?php echo bytebee_icon( 'x' ); // phpcs:ignore ?></a>
						<a href="https://www.facebook.com/sharer/sharer.php?u=<?php echo $u; // phpcs:ignore ?>" target="_blank" rel="noopener" aria-label="Facebook"><?php echo bytebee_icon( 'facebook' ); // phpcs:ignore ?></a>
						<a href="<?php the_permalink(); ?>" class="copy-link" aria-label="<?php esc_attr_e( 'Copy link', 'bytebee' ); ?>"><?php echo bytebee_icon( 'link' ); // phpcs:ignore ?></a>
					</div>
				</div>
			</aside>

			<div>
				<div class="prose"><?php echo $content; // phpcs:ignore -- filtered post content. ?></div>
				<?php echo function_exists( 'bytebee_related_list' ) ? bytebee_related_list( get_the_ID() ) : ''; // phpcs:ignore ?>

				<?php echo in_category( 'gaming' ) ? bytebee_app_boxes() : ''; // phpcs:ignore ?>

				<?php $follow = bytebee_follow_buttons(); if ( $follow ) : ?>
					<aside class="follow-box">
						<div>
							<strong><?php esc_html_e( 'Liked this? See it on video.', 'bytebee' ); ?></strong>
							<p><?php printf( esc_html__( 'Follow %s for unboxings, quick tips and deal alerts.', 'bytebee' ), esc_html( bytebee_handle() ) ); ?></p>
						</div>
						<div class="actions"><?php echo $follow; // phpcs:ignore ?></div>
					</aside>
				<?php endif; ?>

				<footer class="a-foot">
					<div class="tags"><?php the_tags( '', '' ); ?></div>
					<div class="share">
						<a href="https://wa.me/?text=<?php echo $t . '%20' . $u; // phpcs:ignore ?>" target="_blank" rel="noopener" aria-label="WhatsApp"><?php echo bytebee_icon( 'whatsapp' ); // phpcs:ignore ?></a>
						<a href="https://twitter.com/intent/tweet?url=<?php echo $u; ?>&amp;text=<?php echo $t; // phpcs:ignore ?>" target="_blank" rel="noopener" aria-label="X"><?php echo bytebee_icon( 'x' ); // phpcs:ignore ?></a>
						<a href="https://www.linkedin.com/sharing/share-offsite/?url=<?php echo $u; // phpcs:ignore ?>" target="_blank" rel="noopener" aria-label="LinkedIn"><?php echo bytebee_icon( 'linkedin' ); // phpcs:ignore ?></a>
					</div>
				</footer>

			</div>
		</div>
	</article>

	<?php
	$related = new WP_Query( array(
		'posts_per_page'      => 3,
		'post__not_in'        => array( get_the_ID() ),
		'category__in'        => wp_get_post_categories( get_the_ID() ),
		'no_found_rows'       => true,
		'ignore_sticky_posts' => true,
	) );
	if ( $related->post_count < 3 ) {
		$related = new WP_Query( array( 'posts_per_page' => 3, 'post__not_in' => array( get_the_ID() ), 'no_found_rows' => true, 'ignore_sticky_posts' => true ) );
	}
	if ( $related->have_posts() ) :
		?>
		<section class="section" style="padding-bottom:0">
			<div class="wrap">
				<div class="sec-head"><h2><span class="hex" aria-hidden="true"></span><?php esc_html_e( 'Read next', 'bytebee' ); ?></h2></div>
				<div class="grid grid-3">
					<?php
					while ( $related->have_posts() ) {
						$related->the_post();
						get_template_part( 'template-parts/card' );
					}
					wp_reset_postdata();
					?>
				</div>
			</div>
		</section>
		<?php
	endif;
if ( comments_open() || get_comments_number() ) :
	?>
	<div class="wrap"><details class="talk"<?php echo get_comments_number() ? ' open' : ''; ?>><summary><?php echo esc_html( get_comments_number() ? sprintf( _n( '%d comment', '%d comments', get_comments_number(), 'bytebee' ), get_comments_number() ) : __( 'Ask a question or leave a comment', 'bytebee' ) ); ?></summary><?php comments_template(); ?></details></div>
	<?php
endif;
endwhile;
get_footer();
