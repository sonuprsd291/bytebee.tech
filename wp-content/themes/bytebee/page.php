<?php
get_header();
while ( have_posts() ) :
	the_post();
	?>
	<header class="on-dark arch-head">
		<div class="wrap enter"><span class="kicker"><?php echo esc_html( get_bloginfo( 'name' ) ); ?></span><h1><?php the_title(); ?></h1></div>
	</header>
	<div class="wrap"><div class="page-body prose"><?php the_content(); ?></div></div>
	<?php
endwhile;
get_footer();
