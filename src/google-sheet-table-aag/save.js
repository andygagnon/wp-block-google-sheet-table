import { useBlockProps } from '@wordpress/block-editor';

// save.js returns the attributes to be saved to the database.
// The data rendering is handled by view.js on the front end.
export default function Save( { attributes } ) {
	const { googleSheetUrl } = attributes;

	// This wrapper is what gets saved to the database.
	// It's a simple container with the necessary attribute.
	return (
		<div { ...useBlockProps.save( { 'data-google-sheet-url': googleSheetUrl } ) }>
			{/* The front-end rendering will be handled by the view.js file */}
			<p>Loading Google Sheet data...</p>
		</div>
	);
}
