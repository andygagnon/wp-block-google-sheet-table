// view.js for front-end rendering.
import { useState, useEffect } from '@wordpress/element';

// Simple component for table rendering (reused from edit.js)
const GoogleSheetTable = ( { data } ) => {
	if ( ! Array.isArray( data ) || data.length === 0 ) {
		return null;
	}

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

// Main function to initialize and render the block on the front end.
document.addEventListener( 'DOMContentLoaded', () => {
	const blocks = document.querySelectorAll( '.wp-block-create-block-google-sheet-table-aag' );

	blocks.forEach( ( block ) => {
		const googleSheetUrl = block.getAttribute( 'data-google-sheet-url' );
		if ( ! googleSheetUrl ) {
			return;
		}

		// Use React to render the component inside the block.
		const root = ReactDOM.createRoot( block );
		root.render( <GoogleSheetTableLoader googleSheetUrl={ googleSheetUrl } /> );
	} );
} );

// React component to handle state and data fetching for the front end.
const GoogleSheetTableLoader = ( { googleSheetUrl } ) => {
	const [ sheetData, setSheetData ] = useState( null );
	const [ isLoading, setIsLoading ] = useState( true );
	const [ error, setError ] = useState( null );

	useEffect( () => {
		const fetchData = async () => {
			// A regex to check for a valid Google Sheet URL.
			const regex = /^(https?:\/\/)?(docs\.google\.com\/spreadsheets\/d\/)([^/]+)\/edit#gid=(\d+)$/;
			const match = googleSheetUrl.match( regex );

			if ( ! match ) {
				setError( 'Invalid Google Sheet URL.' );
				setIsLoading( false );
				return;
			}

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

		fetchData();
	}, [ googleSheetUrl ] );

	if ( isLoading ) {
		return <p>Loading Google Sheet data...</p>;
	}

	if ( error ) {
		return <div className="google-sheet-table-aag-error">{ error }</div>;
	}

	if ( sheetData ) {
		return <GoogleSheetTable data={ sheetData } />;
	}

	return null;
};
