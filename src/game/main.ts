import { tr } from 'motion/react-m';
import * as Pixi from 'pixi.js';
import 'pixi.js/math-extras';
import * as Sat from 'sat';
import Vec2 from 'vec2'




class Ball {
    ballSprite: Pixi.Graphics;
    dragLineSprite: Pixi.Graphics;

    position: Vec2;
    velocity: Vec2;
    radius: number = 10;

    clicking: boolean;

    friction = 0.02;
    frictionMultiplier = 1;
    forceMultiplier = 10;
    maxForce = 150;


    public constructor()
    {
        this.ballSprite = new Pixi.Graphics().circle(0, 0, this.radius).fill('blue');
        this.dragLineSprite = new Pixi.Graphics();
        this.velocity = new Vec2();
        this.position = new Vec2();
        this.clicking = false;
        this.initBallSprite();
    }

    public update()
    {
        this.position.add(this.velocity.multiply(deltaTime, true))
        this.ballSprite.position.set(this.position.x, this.position.y);
        this.velocity.x -= this.friction*this.frictionMultiplier * this.velocity.x;
        this.velocity.y -= this.friction*this.frictionMultiplier * this.velocity.y;
    }


    private initBallSprite()
    {
        gameContainer.addChild(this.ballSprite);

        this.position.set(app.screen.width / 2+50, app.screen.height / 2)
        this.ballSprite.position.set(this.position.x, this.position.y);

        this.ballSprite.eventMode = 'dynamic';
        this.ballSprite.on("pointerdown", (e) => this.onStartClicking(e));
        this.ballSprite.on("pointerupoutside", (e) => this.onStopClicking(e));
        this.ballSprite.on("pointerup", (e) => this.onStopClicking(e));
        // this.ballSprite.on("globalpointermove", (e) => this.onGlobalMove(e));
    }

    private onGlobalMove(e: Pixi.FederatedPointerEvent)
    {
        this.position.x = e.x;
        this.position.y = e.y;
    }

    private onStartClicking(e: Pixi.FederatedPointerEvent)
    {
        if (this.velocity.length()>0.05) return;
        console.log("clicking")
        this.clicking = true;
        this.ballSprite.on("globalpointermove", (e) => this.onPointerMove(e));
        gameContainer.addChild(this.dragLineSprite);
    }

    private onPointerMove(e: Pixi.FederatedPointerEvent)
    {
        if (!this.clicking) return;
        this.dragLineSprite.clear();

        const dir = new Pixi.Point(e.x - this.position.x, e.y - this.position.y);
        var magnitude = dir.magnitude();
        magnitude = Math.min(magnitude, this.maxForce);
        const dirNorm = dir.normalize();

        this.dragLineSprite.moveTo(this.position.x, this.position.y).lineTo(this.position.x + dirNorm.x * magnitude, this.position.y + dirNorm.y * magnitude).stroke({ width: 5, color: 0xff0000 })
    }

    private onStopClicking(e: Pixi.FederatedPointerEvent)
    {
        if (!this.clicking) return;
        else this.clicking = false;
        this.ballSprite.off("globalpointermove");
        this.dragLineSprite.clear();
        gameContainer.removeChild(this.dragLineSprite);

        const dir = new Vec2(e.x - this.ballSprite.x, e.y - this.ballSprite.y);
        var magnitude = dir.length();
        magnitude = Math.min(magnitude, this.maxForce);
        const dirNorm = dir.normalize();

        this.velocity.x = -dirNorm.x / 100.0 * this.forceMultiplier * magnitude;
        this.velocity.y = -dirNorm.y / 100.0 * this.forceMultiplier * magnitude;
    }
}



class Game {
    ball!: Ball;
    maps!: Map[];
    physics!: Physics;

    static async create(): Promise<Game> {
        const game = new Game;
        game.ball = new Ball();
        game.maps = [await Map.create("testMap.json")]
        game.physics = new Physics();
        game.physics.setBall(game.ball)
        game.loadMap(0);
        return game;
    }

    private loadMap(id: number)
    {
        const ajustX = (app.screen.width - this.maps[id].sprite.width) / 2;
        const ajustY = (app.screen.height - this.maps[id].sprite.height) / 2;
        const map = this.maps[id];
        map.sprite.position.set(ajustX, ajustY);
        gameContainer.addChild(map.sprite);

        
        map.collision_lines.forEach(polygon =>
        {
            const size = polygon.length;
            for (let i = 0; i < size - 1; i++)
            {
                const start = polygon[i].clone().add(ajustX, ajustY);
                const end = polygon[i + 1].clone().add(ajustX, ajustY);
                this.physics.addCollisionLine(start, end);
            }
            const start = polygon[size - 1].clone().add(ajustX, ajustY);
            const end = polygon[0].clone().add(ajustX, ajustY);
            this.physics.addCollisionLine(start, end);
        });

        map.bunkerPolygons.forEach(polygon =>
        {
            const size = polygon.length;
            for (let i = 0; i < size - 1; i++)
            {
                const start = polygon[i].clone().add(ajustX, ajustY);
                const end = polygon[i + 1].clone().add(ajustX, ajustY);
                this.physics.addBunkerPolygon(start, end);
            }
            const start = polygon[size - 1].clone().add(ajustX, ajustY);
            const end = polygon[0].clone().add(ajustX, ajustY);
            this.physics.addBunkerPolygon(start, end);
        });

        map.waterPolygons.forEach(polygon =>
        {
            const size = polygon.length;
            for (let i = 0; i < size - 1; i++)
            {
                const start = polygon[i].clone().add(ajustX, ajustY);
                const end = polygon[i + 1].clone().add(ajustX, ajustY);
                this.physics.addWaterLine(start, end);
            }
            const start = polygon[size - 1].clone().add(ajustX, ajustY);
            const end = polygon[0].clone().add(ajustX, ajustY);
            this.physics.addWaterLine(start, end);
        });


        map.collision_circles.forEach(circle =>
        {
            this.physics.addCircle(circle.pos.add(ajustX+circle.radius, ajustY+circle.radius, true), circle.radius);
        });


        this.physics.setStart(map.start.add(ajustX, ajustY, true));
        this.ball.position.x = map.start.x+ajustX;
        this.ball.position.y = map.start.y+ajustY;
        
        this.physics.setHole(new Circle(map.hole.pos.add(ajustX, ajustY, true), map.hole.radius));
    }

    public update()
    {
        this.ball.update();
        this.physics.update();
    }
}



class Physics {
    collision_polygons: Sat.Polygon[] = [];
    water_polygons: Sat.Polygon[] = [];
    bunker_polygons: Sat.Polygon[] = [];
    circles: Sat.Circle[] = [];


    ball!: Ball;
    ballCircle: Sat.Circle = new Sat.Circle();

    hole!: Sat.Circle;
    start!: Vec2;


    debug: boolean = true;

    debug_polygons: Pixi.Graphics[] = [];
    debug_circles: Pixi.Graphics[] = [];

    debug_ballNormalLine: Pixi.Graphics = new Pixi.Graphics();
    debug_ballCircle: Pixi.Graphics = new Pixi.Graphics();
    debug_ballVelocityLine: Pixi.Graphics = new Pixi.Graphics();

    debug_hole: Pixi.Graphics = new Pixi.Graphics();
    debug_start: Pixi.Graphics = new Pixi.Graphics();

    public setBall(ball: Ball)
    {
        this.ball = ball;
        this.debug_ballCircle.circle(0, 0, this.ball.radius).stroke({ width: 2, color: 'red' });

        this.addDebug(this.debug_ballCircle);
        this.addDebug(this.debug_ballNormalLine);
        this.addDebug(this.debug_ballVelocityLine);
    }

    public setStart(start: Vec2)
    {
        this.start = start;
        this.debug_start.rect(start.x-20, start.y-20, 40, 40).stroke({ width: 2, color: 'red' });
        this.addDebug(this.debug_start);
    }

    public setHole(hole: Circle)
    {
        this.hole = new Sat.Circle(new Sat.Vector(hole.pos.x+hole.radius, hole.pos.y+hole.radius), hole.radius);
        this.debug_hole.circle(hole.pos.x+hole.radius, hole.pos.y+hole.radius, hole.radius).stroke({ width: 2, color: 'red' });
        this.addDebug(this.debug_hole);
    }

    private addDebug(element: Pixi.Graphics)
    {
        if (this.debug) gameContainer.addChild(element);
    }

    public addCollisionLine(start: Vec2, end: Vec2)
    {
        this.collision_polygons.push(new Sat.Polygon(new Sat.Vector(start.x, start.y), [new Sat.Vector(0, 0), new Sat.Vector(end.x - start.x, end.y - start.y)]));
        this.debug_polygons.push(new Pixi.Graphics().poly([start.clone(), end.clone()]).stroke({ width: 3, color: 'red' }));
        this.addDebug(this.debug_polygons[this.debug_polygons.length - 1]);
    }

    public addWaterLine(start: Vec2, end: Vec2)
    {
        this.water_polygons.push(new Sat.Polygon(new Sat.Vector(start.x, start.y), [new Sat.Vector(0, 0), new Sat.Vector(end.x - start.x, end.y - start.y)]));
        this.debug_polygons.push(new Pixi.Graphics().poly([start.clone(), end.clone()]).stroke({ width: 3, color: 'red' }));
        this.addDebug(this.debug_polygons[this.debug_polygons.length - 1]);
    }

    public addBunkerPolygon(points: Vec2[])
    {
        this.bunker_polygons.push(new Sat.Polygon(new Sat.Vector(0, 0), points.map(v => new SAT.Vector(v.x, v.y))));
        this.debug_polygons.push(new Pixi.Graphics().poly(points).stroke({ width: 3, color: 'red' }));
        this.addDebug(this.debug_polygons[this.debug_polygons.length - 1]);
    }



    public addCircle(pos: Vec2, radius: number)
    {
        this.circles.push(new Sat.Circle(new Sat.Vector(pos.x, pos.y), radius));
        this.debug_circles.push(new Pixi.Graphics().circle(pos.x, pos.y, radius).stroke({ width: 3, color: 'red' }));
        this.addDebug(this.debug_circles[this.debug_circles.length-1]);
    }


    public update()
    {
        this.updateCollision();
        this.updateHole();
        this.updateGround();
    }


    private updateCollision()
    {
        if (this.ball == null) throw "[ Physics ] ball is not set";
        if (this.start == null) throw "[ Physics ] start is not set";
        if (this.hole == null) throw "[ Physics ] hole is not set";

        this.debug_ballCircle.position.set(this.ball.position.x, this.ball.position.y);
        this.ballCircle.pos.x = this.ball.position.x;
        this.ballCircle.pos.y = this.ball.position.y;
        this.ballCircle.r = this.ball.radius;


        this.debug_ballNormalLine.clear();
        this.debug_ballVelocityLine.clear();
        
        const normalizedVelocity = this.ball.velocity.clone().normalize()
        this.debug_ballVelocityLine.moveTo(this.ballCircle.pos.x, this.ballCircle.pos.y)
                .lineTo(this.ballCircle.pos.x + normalizedVelocity.x * 100, this.ballCircle.pos.y + normalizedVelocity.y * 100)
                .stroke({ width: 2, color: 'blue' });
        

        const collidedReponses: Sat.Response[] = [];
        
        this.collision_polygons.forEach(polygon =>
        {
            const response = new Sat.Response();
            const collide = Sat.testPolygonCircle(polygon, this.ballCircle, response);
            if (collide)
            {
                collidedReponses.push(response);
            }
        });

        this.circles.forEach(circle =>
        {
            const response = new Sat.Response();
            const collide = Sat.testCircleCircle(circle, this.ballCircle, response);
            if (collide)
            {
                collidedReponses.push(response);
            }
        });
        
        if (collidedReponses.length>0)
        {
            const bestReponse = collidedReponses.reduce((prev, current) => (prev.overlap > current.overlap) ? prev : current);
            this.debug_ballNormalLine.moveTo(this.ballCircle.pos.x, this.ballCircle.pos.y)
                    .lineTo(this.ballCircle.pos.x + bestReponse.overlapN.x * 100, this.ballCircle.pos.y + bestReponse.overlapN.y * 100)
                    .stroke({ width: 4, color: 'red' });
        
            const angleWithNormal = this.ball.velocity.angleTo(new Vec2(-bestReponse.overlapN.x, -bestReponse.overlapN.y));
            this.ball.velocity.rotate(Math.PI);
            this.ball.velocity.rotate(2*angleWithNormal);
            this.ball.position.x += bestReponse.overlapV.x;
            this.ball.position.y += bestReponse.overlapV.y;
        }
    }


    private updateHole()
    {
        if (Sat.testCircleCircle(this.ballCircle, this.hole))
        {
            let dir = this.ballCircle.pos.clone().sub(this.hole.pos);
            let length = dir.len();
            dir.normalize();

            if (length>1)
            {
                let toSubstract = new Vec2(dir.x, dir.y).multiply(8).divide(100);
                console.log(toSubstract.length());
                this.ball.velocity.subtract(toSubstract);
            }
            else
            {
                this.ball.velocity.set(0, 0);
                this.ball.position.set(this.start.x, this.start.y);
            }
        }

    }

    private updateGround()
    {
        this.water_polygons.forEach(polygon =>
        {
            const response = new Sat.Response();
            const collide = Sat.testPolygonCircle(polygon, this.ballCircle, response);
            if (collide)
            {
                this.ball.velocity.set(0, 0);
                this.ball.position.set(this.start.x, this.start.y);
            }
        });


        this.bunker_polygons.forEach(polygon =>
        {
            const response = new Sat.Response();
            const collide = Sat.testPolygonCircle(polygon, this.ballCircle, response);
            if (collide)
            {
                this.ball.frictionMultiplier = 5;
            }
            else
            {
                this.ball.frictionMultiplier = 1;
            }
        });
    }


}



class Circle
{
    pos: Vec2 = new Vec2();
    radius: number = 0;

    public constructor(pos: Vec2 = new Vec2(), radius: number = 0)
    {
        this.pos = pos;
        this.radius = radius;
    }
}

class Map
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




const app = new Pixi.Application();
globalThis.__PIXI_APP__ = app;
await app.init({ background: "rgb(0, 212, 71)", resizeTo: window });
document.body.appendChild(app.canvas);
const gameContainer = new Pixi.Container();
app.stage.addChild(gameContainer);





var deltaTime = 0;
const game = await Game.create();
app.ticker.add((ticker) => {
    deltaTime = ticker.deltaTime;
    game.update();
});




// const testPolyDebug = new Pixi.Graphics().poly([50, 50, 200, 50, 200, 200]).stroke({width:3, color:'red'});
// const testNormalLine = new Pixi.Graphics();
// gameContainer.addChild(testPolyDebug)
// gameContainer.addChild(testNormalLine)

// const testPoly = new Sat.Polygon(new Sat.Vector(50, 50), [new Sat.Vector(0, 0), new Sat.Vector(150, 0), new Sat.Vector(150, 150)])

// app.ticker.add((ticker) => {
//     testNormalLine.clear()

//     const respones = new Sat.Response();
//     // const res = Sat.testCirclePolygon(game.physics.circle, testPoly, respones);
//     const res = Sat.testPolygonCircle(testPoly, game.physics.circle, respones);
//     if (res)
//     {
//         testNormalLine.moveTo(game.ball.position.x, game.ball.position.y).lineTo(game.ball.position.x + respones.overlapN.x*100, game.ball.position.y + respones.overlapN.y*100).stroke({width:2, color:'red'})   ;
//         console.log("test collide");
//     }
// });



//   normalLine.clear()
//   if (res1 && res2)
//   {
//     if (response1.overlap>response2.overlap)
//       normalLine.moveTo(ball.x, ball.y).lineTo(ball.x+response1.overlapN.x*100, ball.y+response1.overlapN.y*100).stroke({width:2, color:'red'})
//     else if (response1.overlap<response2.overlap)
//       normalLine.moveTo(ball.x, ball.y).lineTo(ball.x+response2.overlapN.x*100, ball.y+response2.overlapN.y*100).stroke({width:2, color:'red'})
//     else
//       normalLine.moveTo(ball.x, ball.y).lineTo(ball.x+0, ball.y+100).stroke({width:2, color:'red'})
//     // console.log(response);
//   }
//   else if (res1)
//   {
//       normalLine.moveTo(ball.x, ball.y).lineTo(ball.x+response1.overlapN.x*100, ball.y+response1.overlapN.y*100).stroke({width:2, color:'red'})
//   }
//   else if (res2)
//   {
//       normalLine.moveTo(ball.x, ball.y).lineTo(ball.x+response2.overlapN.x*100, ball.y+response2.overlapN.y*100).stroke({width:2, color:'red'})
//   }
// }

