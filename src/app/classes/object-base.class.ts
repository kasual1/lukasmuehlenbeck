import { BoundingBox } from "../models/bounding-box.model";

export class ObjectBase {
	id: string = '';
	x: number = 0;
	y: number = 0;
	translateX: number;
	translateY: number;
	height: number = 0;
	width: number = 0;
	scale: number = 1;
	topLeft: number[] = [0, 0];
	visible: boolean = true;
	zIndex: number = 1;

	get boundingBox(): BoundingBox {
		return {
			x: this.translateX,
			y: this.translateY,
			width: this.width / this.scale,
			height: this.height / this.scale,
		};
	}

	get transformationMatrix(): string {
		const scale = 1 / this.scale;
		const translateX = this.translateX;
		const translateY = this.translateY;

		return `matrix(${scale}, 0, 0, ${scale}, ${translateX}, ${translateY})`;
	}

	constructor(options: {
		translateX?: number;
		translateY?: number;
		scale?: number;
	}) {
		this.id = this.generateId();
		this.translateX = options.translateX ?? 0;
		this.translateY = options.translateY ?? 0;
		this.scale = options.scale ?? 1;
	}

	isInViewport(viewport: BoundingBox, scale: number): boolean {
		return (
			this.doesBoundingBoxIntersectViewport(viewport) &&
			this.isLargeEnoughAtScale(scale) &&
			this.isNotTooLargeAtScale(scale)
		);
	}


	private generateId(): string {
		return Math.random().toString(36).substr(2, 9);
	}

	private doesBoundingBoxIntersectViewport(viewport: {
		x: number;
		y: number;
		width: number;
		height: number;
	}): boolean {
		return (
			this.boundingBox.x <= viewport.x + viewport.width &&
			this.boundingBox.x + this.boundingBox.width >= viewport.x &&
			this.boundingBox.y <= viewport.y + viewport.height &&
			this.boundingBox.y + this.boundingBox.height >= viewport.y
		);
	}

	private isLargeEnoughAtScale(scale: number): boolean {
		return (
			(this.width / this.scale) * scale > 0.5 &&
			(this.height / this.scale) * scale > 0.5
		);
	}

	private isNotTooLargeAtScale(scale: number): boolean {
		return (scale / this.scale) < 150;
	}
}
