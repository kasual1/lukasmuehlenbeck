import { ObjectBase } from "../classes/object-base.class";

export interface Drawing {
	id: string;
	releaseDate: Date;
	objects: ObjectBase[];
	translateX: number;
	translateY: number;
}