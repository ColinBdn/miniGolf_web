import * as Pixi from 'pixi.js';
import 'pixi.js/math-extras';
import Vec2 from 'vec2'
import { Circle } from './utils'


export default class Map
{
    sprite: Pixi.Sprite = new Pixi.Sprite();
    collision_lines: Vec2[][] = [];
    collision_circles: Circle[] = [];

    start: Vec2 = new Vec2();
    hole: Circle = new Circle();

    bunkerPolygons: Vec2[][] = [];
    waterPolygons: Vec2[][] = [];



    private constructor() {}

    static async create(fileName: string): Promise<Map>
    {
        const map = new Map();
        const response = await fetch("/maps/" + fileName);
        const mapJson = await response.json();

        const image_name = mapJson.layers.find((l:any) => l.name === "image");
        const texture = await Pixi.Assets.load("/maps/" + image_name?.image as string);
        map.sprite.texture = texture
        map.sprite.zIndex = -1;


        const originalWidth  = map.sprite.width;
        const originalHeight = map.sprite.height;

        const targetHeight = 900;
        const scaleY = targetHeight / originalHeight;
        const scaleX = scaleY;

        map.sprite.setSize(originalWidth * scaleX, originalHeight * scaleY);        


        const hole = mapJson.layers.find((l: any) => l.name === "hole")?.objects[0];
        map.hole.pos.x = hole.x*scaleX;
        map.hole.pos.y = hole.y*scaleY;
        map.hole.radius = hole.width/2*scaleX;
        

        const start = mapJson.layers.find((l: any) => l.name === "start")?.objects[0];
        map.start.x = start.x*scaleX;
        map.start.y = start.y*scaleY;




        const collisionObjs = mapJson.layers.find((l: any) => l.name === "collisions")?.objects;
        collisionObjs.forEach((obj: any) => {
            if (obj.type == "polygon")
            {
                map.collision_lines.push([])
                const size = obj.polygon.length;
                for (let i = 0; i < size; i++)
                {
                    map.collision_lines[map.collision_lines.length-1].push(new Vec2(obj.polygon[i].x*scaleX + obj.x*scaleX, obj.polygon[i].y*scaleY + obj.y*scaleY))
                }
            }
            else if (obj.type == "circle")
            {
                map.collision_circles.push(new Circle(new Vec2(obj.x*scaleX, obj.y*scaleY), obj.width/2*scaleX))
            }
        });



        const waterObjs = mapJson.layers.find((l: any) => l.name === "ground")?.objects;
        waterObjs.forEach((obj: any) => {
            if (obj.type == "water")
            {
                map.waterPolygons.push([]);
                const size = obj.polygon.length;
                for (let i = 0; i < size; i++)
                {
                    map.waterPolygons[map.waterPolygons.length-1].push(new Vec2(obj.polygon[i].x*scaleX + obj.x*scaleX, obj.polygon[i].y*scaleY + obj.y*scaleY));
                }
            }
            else if (obj.type == "bunker")
            {
                map.bunkerPolygons.push([]);
                const size = obj.polygon.length;
                for (let i = 0; i < size; i++)
                {
                    map.bunkerPolygons[map.bunkerPolygons.length-1].push(new Vec2(obj.polygon[i].x*scaleX + obj.x*scaleX, obj.polygon[i].y*scaleY + obj.y*scaleY));
                }
            }
        });

        return map;
    }
}
