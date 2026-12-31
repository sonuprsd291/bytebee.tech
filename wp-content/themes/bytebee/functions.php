<?php
/**
 * ByteBee theme setup. Self-contained: needs no plugins.
 */

defined( 'ABSPATH' ) || exit;

define( 'BYTEBEE_VERSION', '2.0.0' );

require get_template_directory() . '/inc/template-tags.php';
require get_template_directory() . '/inc/seo.php';
if ( is_readable( get_template_directory() . '/inc/news-seo.php' ) ) {
	require get_template_directory() . '/inc/news-seo.php';
}
require get_template_directory() . '/inc/customizer.php';
if ( is_readable( get_template_directory() . '/inc/affiliate.php' ) ) { // Uploads go file by file.
	require get_template_directory() . '/inc/affiliate.php';
}
require get_template_directory() . '/inc/isolation.php';
require get_template_directory() . '/inc/social-feed.php';
if ( is_readable( get_template_directory() . '/inc/plugin-check.php' ) ) { require get_template_directory() . '/inc/plugin-check.php'; } // temporary

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'bytebee', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support( 'custom-logo', array( 'height' => 72, 'width' => 72, 'flex-height' => true, 'flex-width' => true ) );

	add_image_size( 'bytebee-card', 640, 400, true );
	add_image_size( 'bytebee-lead', 1280, 720, true );

	register_nav_menus( array(
		'primary' => __( 'Primary menu', 'bytebee' ),
		'footer'  => __( 'Footer menu', 'bytebee' ),
	) );
} );

add_action( 'wp_enqueue_scripts', function () {
	$css = get_stylesheet_directory() . '/style.css';
	wp_enqueue_style( 'bytebee', get_stylesheet_uri(), array(), file_exists( $css ) ? (string) filemtime( $css ) : BYTEBEE_VERSION );
	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
} );

/* Small inline script: menu, search, reading progress, contents highlight, copy link. */
add_action( 'wp_footer', function () {
	?>
<script>
(function(){
var h=document.querySelector('.site-header');if(!h)return;
function tog(btn,cls,other){btn&&btn.addEventListener('click',function(){var o=h.classList.toggle(cls);btn.setAttribute('aria-expanded',o);if(other){h.classList.remove(other)}if(cls==='searching'&&o){var i=document.getElementById('hs');i&&i.focus()}})}
tog(h.querySelector('.nav-toggle'),'open','searching');tog(h.querySelector('.search-toggle'),'searching','open');
document.addEventListener('keydown',function(e){if(e.key==='Escape'){h.classList.remove('open','searching')}});
var bar=h.querySelector('.read-progress'),body=document.querySelector('.prose');
if(bar&&body){var f=function(){var r=body.getBoundingClientRect(),t=r.height-innerHeight*.6;bar.style.width=Math.max(0,Math.min(1,-r.top/(t>0?t:1)))*100+'%'};addEventListener('scroll',f,{passive:true});f()}
var links=document.querySelectorAll('.toc a');
if(links.length&&'IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-20% 0px -70% 0px'});links.forEach(function(l){var t=document.getElementById(l.getAttribute('href').slice(1));t&&io.observe(t)})}
var ig=document.querySelectorAll('iframe[data-src]');if(ig.length&&'IntersectionObserver'in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.src=e.target.dataset.src;o.unobserve(e.target)}})},{rootMargin:'300px'});ig.forEach(function(f){o.observe(f)})}else{ig.forEach(function(f){f.src=f.dataset.src})}
document.querySelectorAll('.yt[data-yt]').forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();var f=a.querySelector('.yt-frame'),i=document.createElement('iframe');i.src='https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&rel=0&playsinline=1';i.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';i.allowFullscreen=true;i.title=a.querySelector('.yt-title').textContent;f.innerHTML='';f.appendChild(i);a.classList.add('playing')})});
document.querySelectorAll('.copy-link').forEach(function(a){a.addEventListener('click',function(e){if(!navigator.clipboard)return;e.preventDefault();navigator.clipboard.writeText(a.href).then(function(){a.setAttribute('aria-label','Link copied');a.style.background='var(--bee)'})})});
})();
</script>
	<?php
}, 99 );

/* Trim front-end weight. */
add_action( 'init', function () {
	remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	remove_action( 'wp_print_styles', 'print_emoji_styles' );
	remove_action( 'wp_head', 'wp_generator' );
	remove_action( 'wp_head', 'wlwmanifest_link' );
	remove_action( 'wp_head', 'rsd_link' );
} );

add_filter( 'excerpt_length', function () { return 28; } );
add_filter( 'excerpt_more', function () { return '…'; } );

/* Show 12 posts on archives so grids fill evenly. */
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && ( $q->is_archive() || $q->is_search() || $q->is_home() ) ) {
		$q->set( 'posts_per_page', 12 );
	}
} );

/* The featured image without its hook text, for places where the text would sit under a title or be cut off. */
function bytebee_clean_thumbnail( $size, $attr = array() ) {
	$clean = (int) get_post_meta( get_the_ID(), 'bytebee_clean_image', true );
	$image = $clean ? wp_get_attachment_image( $clean, $size, false, $attr ) : '';
	return $image ? $image : get_the_post_thumbnail( null, $size, $attr );
}

/* Lead story picture: phones get the small 16:10 crop, larger screens the wide one. */
function bytebee_lead_picture() {
	$id    = (int) get_post_meta( get_the_ID(), 'bytebee_clean_image', true );
	$id    = $id && wp_attachment_is_image( $id ) ? $id : get_post_thumbnail_id();
	$small = wp_get_attachment_image_url( $id, 'bytebee-card' );
	$image = wp_get_attachment_image( $id, 'bytebee-lead', false, array( 'loading' => 'eager', 'fetchpriority' => 'high', 'alt' => '' ) );
	return $small ? '<picture><source media="(max-width: 700px)" srcset="' . esc_url( $small ) . '">' . $image . '</picture>' : $image;
}

/* Card picture: phones show a small version, where hook text could not be read, so they get the picture without it. */
function bytebee_card_picture() {
	$clean = (int) get_post_meta( get_the_ID(), 'bytebee_clean_image', true );
	$small = $clean ? wp_get_attachment_image_url( $clean, 'medium' ) : '';
	$image = get_the_post_thumbnail( null, 'bytebee-card', array( 'loading' => 'lazy', 'alt' => '' ) );
	return $small ? '<picture><source media="(max-width: 600px)" srcset="' . esc_url( $small ) . '">' . $image . '</picture>' : $image;
}
