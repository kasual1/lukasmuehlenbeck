import { Object } from "../classes/path.class";

export interface Drawing {
	id: string;
	releaseDate: Date;
	objects: Object[];
	translateX: number;
	translateY: number;
}