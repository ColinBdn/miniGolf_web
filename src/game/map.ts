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

        const testMap_image = mapJson.layers.find((l:any) => l.name === "image");
        const testMap_texture = await Pixi.Assets.load("/maps/" + testMap_image?.image as String);
        map.sprite.texture = testMap_texture
        map.sprite.zIndex = -1;


        

        const hole = mapJson.layers.find((l: any) => l.name === "hole")?.objects[0];
        map.hole.pos.x = hole.x;
        map.hole.pos.y = hole.y;
        map.hole.radius = hole.width/2;
        

        const start = mapJson.layers.find((l: any) => l.name === "start")?.objects[0];
        map.start.x = start.x;
        map.start.y = start.y;





        const collisionObjs = mapJson.layers.find((l: any) => l.name === "collisions")?.objects;
        collisionObjs.forEach((obj: any) => {
            if (obj.type == "polygon")
            {
                map.collision_lines.push([])
                const size = obj.polygon.length;
                for (let i = 0; i < size; i++)
                {
                    map.collision_lines[map.collision_lines.length-1].push(new Vec2(obj.polygon[i].x + obj.x, obj.polygon[i].y + obj.y))
                }
            }
            else if (obj.type == "circle")
            {
                map.collision_circles.push(new Circle(new Vec2(obj.x, obj.y), obj.width/2))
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
                    map.waterPolygons[map.waterPolygons.length-1].push(new Vec2(obj.polygon[i].x + obj.x, obj.polygon[i].y + obj.y));
                }
            }
            else if (obj.type == "bunker")
            {
                map.bunkerPolygons.push([]);
                const size = obj.polygon.length;
                for (let i = 0; i < size; i++)
                {
                    map.bunkerPolygons[map.bunkerPolygons.length-1].push(new Vec2(obj.polygon[i].x + obj.x, obj.polygon[i].y + obj.y));
                }
            }
        });

        return map;
    }
}
