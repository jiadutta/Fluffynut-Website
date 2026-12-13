<?php
/**
 * Plugin Name: FluffyNut CMS & CRM
 * Description: Manage FluffyNut blogs, adoptable animals, marketplace items, and website enquiries in WordPress.
 * Version: 1.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

function fluffynut_register_content_types() {
	$types = array(
		'blog' => array( 'Blogs', 'Blog', 'dashicons-welcome-write-blog', true ),
		'fluffy_animal' => array( 'Pets for Adoption/Fostering', 'Animal', 'dashicons-heart', true ),
		'fluffy_market_item' => array( 'Marketplace Items', 'Marketplace Item', 'dashicons-cart', true ),
	);
	foreach ( $types as $type => $details ) {
		register_post_type( $type, array(
			'labels' => array( 'name' => $details[0], 'singular_name' => $details[1], 'add_new_item' => 'Add ' . $details[1], 'edit_item' => 'Edit ' . $details[1] ),
			'public' => $details[3], 'show_in_rest' => true, 'rest_base' => $type,
			'has_archive' => false, 'menu_icon' => $details[2],
			'supports' => array( 'title', 'editor', 'thumbnail', 'excerpt', 'custom-fields' ),
		) );
	}
	register_post_type( 'fluffy_enquiry', array(
		'labels' => array( 'name' => 'Website Enquiries', 'singular_name' => 'Enquiry', 'add_new' => 'Add Enquiry', 'edit_item' => 'View Enquiry' ),
		'public' => false, 'show_ui' => true, 'show_in_rest' => false, 'exclude_from_search' => true,
		'menu_icon' => 'dashicons-email-alt', 'supports' => array( 'title', 'editor' ),
	) );
}
add_action( 'init', 'fluffynut_register_content_types' );

function fluffynut_meta_fields() {
	foreach ( array( 'fluffy_animal', 'fluffy_market_item' ) as $type ) {
		register_post_meta( $type, 'fluffynut_price', array( 'type' => 'string', 'single' => true, 'show_in_rest' => true, 'sanitize_callback' => 'sanitize_text_field', 'auth_callback' => '__return_true' ) );
		register_post_meta( $type, 'fluffynut_status', array( 'type' => 'string', 'single' => true, 'show_in_rest' => true, 'sanitize_callback' => 'sanitize_text_field', 'auth_callback' => '__return_true' ) );
	}
}
add_action( 'init', 'fluffynut_meta_fields' );

function fluffynut_add_meta_boxes() {
	foreach ( array( 'fluffy_animal' => 'Animal details', 'fluffy_market_item' => 'Marketplace details' ) as $type => $title ) {
		add_meta_box( 'fluffynut_details', $title, 'fluffynut_render_details', $type, 'side' );
	}
	add_meta_box( 'fluffynut_enquiry_details', 'Submission details', 'fluffynut_render_enquiry', 'fluffy_enquiry', 'normal', 'high' );
}
add_action( 'add_meta_boxes', 'fluffynut_add_meta_boxes' );

function fluffynut_render_details( $post ) {
	wp_nonce_field( 'fluffynut_save_meta', 'fluffynut_nonce' );
	$price = get_post_meta( $post->ID, 'fluffynut_price', true );
	$status = get_post_meta( $post->ID, 'fluffynut_status', true );
	$is_animal = 'fluffy_animal' === $post->post_type;
	if ( ! $status ) { $status = 'Available'; }
	echo '<p><label>Price (optional)<br><input class="widefat" name="fluffynut_price" value="' . esc_attr( $price ) . '"></label></p>';
	echo '<p><label>Status<br><select class="widefat" name="fluffynut_status">';
	$statuses = $is_animal ? array( 'Available' => 'Available', 'Adopted' => 'Adopted', 'Fostered' => 'Fostered' ) : array( 'Available' => 'Available', 'Sold out' => 'Sold out' );
	foreach ( $statuses as $value => $label ) {
		echo '<option value="' . esc_attr( $value ) . '" ' . selected( $status, $value, false ) . '>' . esc_html( $label ) . '</option>';
	}
	echo '</select></label></p><p>Use the title, main editor, and Featured image for the public card.</p>';
}

function fluffynut_render_enquiry( $post ) {
	echo '<p><strong>Type:</strong> ' . esc_html( get_post_meta( $post->ID, '_fluffy_type', true ) ) . '</p>';
	foreach ( array( 'Name' => '_fluffy_name', 'Email' => '_fluffy_email', 'Phone' => '_fluffy_phone', 'Animal' => '_fluffy_animal', 'Skills' => '_fluffy_skills' ) as $label => $key ) {
		$value = get_post_meta( $post->ID, $key, true );
		if ( $value ) { echo '<p><strong>' . esc_html( $label ) . ':</strong> ' . esc_html( $value ) . '</p>'; }
	}
	echo '<p><strong>Message:</strong></p><div>' . wp_kses_post( wpautop( $post->post_content ) ) . '</div>';
}

function fluffynut_save_meta( $post_id ) {
	if ( ! isset( $_POST['fluffynut_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['fluffynut_nonce'] ) ), 'fluffynut_save_meta' ) || ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_post', $post_id ) ) { return; }
	foreach ( array( 'fluffynut_price', 'fluffynut_status' ) as $field ) {
		if ( isset( $_POST[$field] ) ) { update_post_meta( $post_id, $field, sanitize_text_field( wp_unslash( $_POST[$field] ) ) ); }
	}
}
add_action( 'save_post_fluffy_animal', 'fluffynut_save_meta' );
add_action( 'save_post_fluffy_market_item', 'fluffynut_save_meta' );

function fluffynut_public_content_query( $args ) {
	$args['meta_query'] = array_merge( $args['meta_query'] ?? array(), array( array( 'key' => 'fluffynut_status', 'value' => 'Available', 'compare' => '=' ) ) );
	return $args;
}
add_filter( 'rest_fluffy_animal_query', 'fluffynut_public_content_query' );
add_filter( 'rest_fluffy_market_item_query', 'fluffynut_public_content_query' );

function fluffynut_enquiry_columns( $columns ) {
	return array( 'cb' => $columns['cb'], 'title' => 'Submission', 'fluffy_type' => 'Type', 'fluffy_email' => 'Email', 'fluffy_phone' => 'Phone', 'date' => 'Received' );
}
add_filter( 'manage_fluffy_enquiry_posts_columns', 'fluffynut_enquiry_columns' );

function fluffynut_enquiry_column_value( $column, $post_id ) {
	$meta = array( 'fluffy_type' => '_fluffy_type', 'fluffy_email' => '_fluffy_email', 'fluffy_phone' => '_fluffy_phone' );
	if ( isset( $meta[$column] ) ) { echo esc_html( get_post_meta( $post_id, $meta[$column], true ) ); }
}
add_action( 'manage_fluffy_enquiry_posts_custom_column', 'fluffynut_enquiry_column_value', 10, 2 );

function fluffynut_register_routes() {
	foreach ( array( 'contact', 'volunteer', 'adoption' ) as $kind ) {
		register_rest_route( 'fluffynut/v1', '/' . $kind, array( 'methods' => 'POST', 'callback' => 'fluffynut_receive_enquiry', 'permission_callback' => '__return_true', 'args' => array() ) );
	}
}
add_action( 'rest_api_init', 'fluffynut_register_routes' );

function fluffynut_receive_enquiry( $request ) {
	$data = $request->get_json_params();
	if ( ! is_array( $data ) ) { $data = $request->get_params(); }
	$name = sanitize_text_field( $data['name'] ?? '' );
	$email = sanitize_email( $data['email'] ?? '' );
	$message = sanitize_textarea_field( $data['message'] ?? '' );
	$phone = sanitize_text_field( $data['phone'] ?? '' );
	$route = trim( (string) $request->get_route(), '/' );
	$kind = sanitize_key( basename( $route ) );
	if ( ! $name || ! is_email( $email ) ) { return new WP_Error( 'invalid_submission', 'Please provide your name and a valid email address.', array( 'status' => 400 ) ); }
	if ( 'volunteer' === $kind && ( ! $phone || empty( $data['skills'] ) ) ) { return new WP_Error( 'invalid_submission', 'Please provide your phone number and skills.', array( 'status' => 400 ) ); }
	if ( 'adoption' === $kind && ( ! $phone || empty( $data['animalName'] ) ) ) { return new WP_Error( 'invalid_submission', 'Please provide your phone number and the animal name.', array( 'status' => 400 ) ); }
	if ( 'contact' === $kind && ! $message ) { return new WP_Error( 'invalid_submission', 'Please enter a message.', array( 'status' => 400 ) ); }
	$labels = array( 'contact' => 'Contact', 'volunteer' => 'Volunteer', 'adoption' => 'Adoption/Fostering' );
	$body = 'contact' === $kind ? $message : sanitize_textarea_field( $data['skills'] ?? ( $data['message'] ?? '' ) );
	$id = wp_insert_post( array( 'post_type' => 'fluffy_enquiry', 'post_status' => 'private', 'post_title' => $labels[$kind] . ': ' . $name, 'post_content' => $body ), true );
	if ( is_wp_error( $id ) ) { return new WP_Error( 'submission_failed', 'The form could not be saved. Please try again.', array( 'status' => 500 ) ); }
	$meta = array( '_fluffy_type' => $labels[$kind], '_fluffy_name' => $name, '_fluffy_email' => $email, '_fluffy_phone' => $phone, '_fluffy_animal' => sanitize_text_field( $data['animalName'] ?? '' ), '_fluffy_skills' => sanitize_textarea_field( $data['skills'] ?? '' ) );
	foreach ( $meta as $key => $value ) { if ( $value ) { update_post_meta( $id, $key, $value ); } }
	return new WP_REST_Response( array( 'message' => 'Thank you! Your submission has been received.' ), 201 );
}
