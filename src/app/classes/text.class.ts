import { ObjectBase } from "./object-base.class";

export class Text extends ObjectBase {

	value: string = '';

	constructor(options: {
		translateX?: number;
		translateY?: number;
		scale?: number;
		value: string;
		width: number;
		height: number;
	}) {
		super({
			translateX: options.translateX,
			translateY: options.translateY,
			scale: options.scale
		});
		this.value = options.value;
		this.width = options.width;
		this.height = options.height;
	}

	centerInViewport(): void {
		const viewportWidth = window.innerWidth;
		const viewportHeight = window.innerHeight;

		this.translateX = ((viewportWidth - this.width) / this.scale / 2) + this.width / 2 / this.scale;
		this.translateY =  ((viewportHeight - this.height) / this.scale / 2) +  this.height / 2 / this.scale;
	}
}