import { defineEventHandler } from 'h3';
import { promises as fs } from 'fs';
import * as path from 'path';
import { Drawing } from '../../models/drawing.model';
import { dateReviver } from '../../utils/date-reviver';

export default defineEventHandler(async (event) => {
	try {
		const filePath = path.resolve('src/server/data/drawings.json');
		const data = await fs.readFile(filePath, 'utf-8');
		const drawings: Drawing[] = JSON.parse(data, dateReviver);
		const today = new Date();

		const releasedDrawings = drawings.filter(drawing => drawing.releaseDate <= today);

		return releasedDrawings;
	} catch (error: any) {
		return { error: error.message };
	}
});
