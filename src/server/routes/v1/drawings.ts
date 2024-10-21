import { defineEventHandler } from 'h3';
import { drawings } from '../../data/drawings';

export default defineEventHandler(async (event) => {
	try {

		const today = new Date();

		return drawings
				.filter(drawing => drawing.releaseDate <= today)
				.sort((a, b) => a.releaseDate.getTime() - b.releaseDate.getTime());
				
	} catch (error: any) {
		return { error: error.message };
	}
});
