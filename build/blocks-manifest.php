<?php
// This file is generated. Do not modify it manually.
return array(
	'google-sheet-table-aag' => array(
		'apiVersion' => 2,
		'name' => 'create-block/google-sheet-table-aag',
		'version' => '1.0.0',
		'title' => 'Google Sheet Table AAG',
		'category' => 'common',
		'icon' => 'analytics',
		'description' => 'A block that fetches data directly from a public Google Sheet and displays it in a table.',
		'attributes' => array(
			'googleSheetUrl' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'supports' => array(
			'html' => false,
			'align' => true
		),
		'textdomain' => 'google-sheet-table-aag',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js'
	)
);
