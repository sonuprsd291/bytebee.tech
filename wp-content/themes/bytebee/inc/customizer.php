<?php
defined( 'ABSPATH' ) || exit;

/** Appearance → Customize → ByteBee: hero text and social links. */
add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'bytebee', array( 'title' => __( 'ByteBee', 'bytebee' ), 'priority' => 30 ) );

	$fields = array(
		'bytebee_hero_title'    => array( __( 'Homepage headline', 'bytebee' ), 'The go-to destination for gadget news', 'sanitize_text_field' ),
		'bytebee_hero_text'     => array( __( 'Homepage intro', 'bytebee' ), 'Gadget news, honest reviews and the best deals, explained without the jargon.', 'sanitize_text_field' ),
		'bytebee_footer_about'  => array( __( 'Footer about text', 'bytebee' ), 'ByteBee covers gadgets, apps and the tech you actually use, with reviews and deals picked for Indian buyers.', 'sanitize_text_field' ),
		'bytebee_social_youtube'   => array( 'YouTube URL', 'https://www.youtube.com/@bytebee_tech', 'esc_url_raw' ),
		'bytebee_social_instagram' => array( 'Instagram URL', 'https://www.instagram.com/bytebee.tech/', 'esc_url_raw' ),
		'bytebee_social_x'         => array( 'X URL', '', 'esc_url_raw' ),
		'bytebee_social_facebook'  => array( 'Facebook URL', '', 'esc_url_raw' ),
	);
	$fields['bytebee_app_name'] = array( 'App name (promo)', 'Mochi Party', 'sanitize_text_field' );
	$fields['bytebee_app_url']  = array( 'App page URL (promo, leave empty to hide)', 'https://joyzo.bytebee.tech/', 'esc_url_raw' );
	$fields['bytebee_youtube_channel_id'] = array( 'YouTube channel ID (for latest videos)', 'UCsrYg_2zOlteaprRl6xOa8A', 'sanitize_text_field' );
	foreach ( $fields as $id => $f ) {
		$wp_customize->add_setting( $id, array( 'default' => $f[1], 'sanitize_callback' => $f[2], 'transport' => 'refresh' ) );
		$wp_customize->add_control( $id, array( 'label' => $f[0], 'section' => 'bytebee', 'type' => 'esc_url_raw' === $f[2] ? 'url' : 'text' ) );
	}
	$wp_customize->add_setting( 'bytebee_instagram_posts', array( 'default' => "https://www.instagram.com/reel/DfEe5juhWWf/\nhttps://www.instagram.com/reel/DeY-Pk5hBJJ/\nhttps://www.instagram.com/reel/DeJaohlB6St/\nhttps://www.instagram.com/reel/Dd6OS_9hNBw/", 'sanitize_callback' => 'sanitize_textarea_field' ) );
	$wp_customize->add_control( 'bytebee_instagram_posts', array( 'label' => __( 'Instagram reels to show (one link per line, up to 4)', 'bytebee' ), 'section' => 'bytebee', 'type' => 'textarea' ) );
} );

function bytebee_mod( $id, $default ) {
	$v = get_theme_mod( $id, $default );
	return '' === $v ? $default : $v;
}

/** A social profile URL from the Customizer (defaults: Instagram @bytebee.tech, YouTube @bytebee_tech). */
function bytebee_social_url( $key ) {
	$defaults = array(
		'instagram' => 'https://www.instagram.com/bytebee.tech/',
		'youtube'   => 'https://www.youtube.com/@bytebee_tech',
	);
	return get_theme_mod( 'bytebee_social_' . $key, isset( $defaults[ $key ] ) ? $defaults[ $key ] : '' );
}
