import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { TextControl, PanelBody, Spinner } from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';
import './editor.scss';

// A simple component to render the table.
// This is a reusable component for both the editor and front end.
const GoogleSheetTable = ( { data } ) => {
	// If data is not an array or is empty, return null.
	if ( ! Array.isArray( data ) || data.length === 0 ) {
		return null;
	}

	// Assuming the first row is the header.
	const header = data[ 0 ];
	const rows = data.slice( 1 );

	return (
		<table className="google-sheet-table-aag-table">
			<thead>
				<tr>
					{ header.map( ( cell, index ) => (
						<th key={ index }>{ cell }</th>
					) ) }
				</tr>
			</thead>
			<tbody>
				{ rows.map( ( row, rowIndex ) => (
					<tr key={ rowIndex }>
						{ row.map( ( cell, cellIndex ) => (
							<td key={ cellIndex }>{ cell }</td>
						) ) }
					</tr>
				) ) }
			</tbody>
		</table>
	);
};

export default function Edit( { attributes, setAttributes } ) {
	const { googleSheetUrl } = attributes;
	const [ sheetData, setSheetData ] = useState( null );
	const [ isLoading, setIsLoading ] = useState( false );
	const [ error, setError ] = useState( null );

	// Custom function to fetch the data from the Google Sheet.
	// We use the Google Sheet public export URL.
	const fetchData = async ( url ) => {
		if ( ! url ) {
			return;
		}
		// A regex to check for a valid Google Sheet URL
		const regex = /^(https?:\/\/)?(docs\.google\.com\/spreadsheets\/d\/)([^/]+)\/edit#gid=(\d+)$/;
		const match = url.match( regex );

		if ( ! match ) {
			setError( 'Invalid Google Sheet URL. Please use the "Share -> Publish to web" public URL format.' );
			setSheetData( null );
			return;
		}

		setIsLoading( true );
		setError( null );
		setSheetData( null );

		// Construct the export URL for a CSV format
		const sheetId = match[3];
		const gid = match[4];
		const exportUrl = `https://docs.google.com/spreadsheets/d/${ sheetId }/export?format=csv&gid=${ gid }`;

		try {
			const response = await fetch( exportUrl );
			if ( ! response.ok ) {
				throw new Error( `HTTP error! status: ${ response.status }` );
			}
			const csvText = await response.text();
			const parsedData = csvText
				.split( '\n' )
				.map( ( row ) => row.split( ',' ).map( ( cell ) => cell.trim() ) );

			setSheetData( parsedData );
		} catch ( fetchError ) {
			setError( `Failed to fetch data: ${ fetchError.message }` );
		} finally {
			setIsLoading( false );
		}
	};

	// The useEffect hook runs when the 'googleSheetUrl' attribute changes.
	useEffect( () => {
		fetchData( googleSheetUrl );
	}, [ googleSheetUrl ] );

	// Set up block properties and class names.
	const blockProps = useBlockProps( {
		className: 'google-sheet-table-aag-block',
	} );

	return (
		<>
			{/* InspectorControls provides a sidebar for block settings. */}
			<InspectorControls>
				<PanelBody title={ __( 'Google Sheet Settings', 'google-sheet-table-aag' ) }>
					<TextControl
						label={ __( 'Google Sheet URL', 'google-sheet-table-aag' ) }
						value={ googleSheetUrl }
						onChange={ ( url ) => setAttributes( { googleSheetUrl: url } ) }
						help={ __( 'Enter the public URL of your Google Sheet. Go to File > Share > Publish to web and copy the link.', 'google-sheet-table-aag' ) }
					/>
				</PanelBody>
			</InspectorControls>
			{/* Main block content. */}
			<div { ...blockProps }>
				{ googleSheetUrl ? (
					<>
						{ isLoading && <Spinner /> }
						{ error && <div className="google-sheet-table-aag-error">{ error }</div> }
						{ sheetData && <GoogleSheetTable data={ sheetData } /> }
					</>
				) : (
					<p>
						{ __( 'Enter a Google Sheet URL in the sidebar to display its content.', 'google-sheet-table-aag' ) }
					</p>
				) }
			</div>
		</>
	);
}
