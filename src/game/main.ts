import { clipPath, col } from 'motion/react-client';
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

    friction = 0.01;
    forceMultiplier = 10;
    maxForce = 200;


    public constructor()
    {
        this.ballSprite = new Pixi.Graphics().circle(0, 0, this.radius).fill('blue');
        this.dragLineSprite = new Pixi.Graphics();
        this.velocity = new Vec2(0, 0);
        this.position = new Vec2(0, 0);
        this.clicking = false;
        this.initBallSprite();
    }

    public update()
    {
        this.position.add(this.velocity.multiply(deltaTime, true))
        this.ballSprite.position.set(this.position.x, this.position.y);
        this.velocity.x -= this.friction * this.velocity.x;
        this.velocity.y -= this.friction * this.velocity.y;
        if (Math.abs(this.velocity.length()) < 0.2) this.velocity.set(0, 0);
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
        if (this.velocity.x != 0 || this.velocity.y != 0) return;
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


    private constructor() { }

    static async create(): Promise<Game> {
        const game = new Game;
        game.ball = new Ball();
        game.maps = [await Map.create("testMap.json")]
        game.physics = new Physics(game.ball)
        game.loadMap(0);
        return game;
    }

    private loadMap(id: number)
    {
        const ajustX = (app.screen.width - this.maps[id].sprite.width) / 2;
        const ajustY = (app.screen.height - this.maps[id].sprite.height) / 2;
        this.maps[id].sprite.position.set(ajustX, ajustY);
        gameContainer.addChild(this.maps[id].sprite);

        const size = this.maps[id].collisionWalls.length;
        for (let i = 0; i < size - 1; i++)
        {
            const start = this.maps[id].collisionWalls[i].clone().add(ajustX, ajustY);
            const end = this.maps[id].collisionWalls[i + 1].clone().add(ajustX, ajustY);
            this.physics.addLine(start, end);
        }
        const start = this.maps[id].collisionWalls[size - 1].clone().add(ajustX, ajustY);
        const end = this.maps[id].collisionWalls[0].clone().add(ajustX, ajustY);
        this.physics.addLine(start, end);
    }

    public update()
    {
        this.ball.update();
        this.physics.update();
    }
}



class Physics {
    polygons: Sat.Polygon[];
    circle: Sat.Circle;
    ball: Ball;

    debugPolygons: Pixi.Graphics[];
    debugCircle: Pixi.Graphics;
    debugNormalLine: Pixi.Graphics;
    debugVelocityLine: Pixi.Graphics;
    debug: boolean;

    public constructor(ball: Ball)
    {
        this.polygons = [];
        this.ball = ball;
        this.circle = new Sat.Circle();


        this.debug = true;

        this.debugPolygons = [];
        this.debugCircle = new Pixi.Graphics().circle(0, 0, this.ball.radius).stroke({ width: 2, color: 'red' });
        this.debugNormalLine = new Pixi.Graphics();
        this.debugVelocityLine = new Pixi.Graphics();
        this.addDebug(this.debugCircle);
        this.addDebug(this.debugNormalLine);
        this.addDebug(this.debugVelocityLine);
    }

    private addDebug(element: Pixi.Graphics)
    {
        if (this.debug) gameContainer.addChild(element);
    }

    public addLine(start: Vec2, end: Vec2)
    {
        this.polygons.push(new Sat.Polygon(new Sat.Vector(start.x, start.y), [new Sat.Vector(0, 0), new Sat.Vector(end.x - start.x, end.y - start.y)]));
        this.debugPolygons.push(new Pixi.Graphics().poly([start.clone(), end.clone()]).stroke({ width: 3, color: 'red' }));
        this.addDebug(this.debugPolygons[this.debugPolygons.length - 1]);
        console.log(this.polygons[0])
    }

    public update()
    {
        this.debugCircle.position = this.ball.position;
        this.circle.pos.x = this.ball.position.x;
        this.circle.pos.y = this.ball.position.y;
        this.circle.r = this.ball.radius;


        const collidedReponses: Sat.Response[] = [];
        this.debugNormalLine.clear()
        this.debugVelocityLine.clear()

        const normalizedVelocity = this.ball.velocity.clone().normalize()
        this.debugVelocityLine.moveTo(this.circle.pos.x, this.circle.pos.y).lineTo(this.circle.pos.x + normalizedVelocity.x * 100, this.circle.pos.y + normalizedVelocity.y * 100).stroke({ width: 2, color: 'blue' })

        this.polygons.forEach(element => {
            const response = new Sat.Response();
            const collide = Sat.testPolygonCircle(element, this.circle, response)
            if (collide)
            {
                collidedReponses.push(response);
            }
        });
        
        if (collidedReponses.length>0)
        {
            const bestReponse = collidedReponses.reduce((prev, current) => (prev.overlap > current.overlap) ? prev : current)
            this.debugNormalLine.moveTo(this.circle.pos.x, this.circle.pos.y).lineTo(this.circle.pos.x + bestReponse.overlapN.x * 100, this.circle.pos.y + bestReponse.overlapN.y * 100).stroke({ width: 4, color: 'red' })
        
            const angleWithNormal = game.ball.velocity.angleTo(new Vec2(-bestReponse.overlapN.x, -bestReponse.overlapN.y))
            console.log(angleWithNormal*180/Math.PI)
            game.ball.velocity.rotate(Math.PI);
            game.ball.velocity.rotate(2*angleWithNormal);
            game.ball.position.x += bestReponse.overlapV.x;
            game.ball.position.y += bestReponse.overlapV.y;
        }
    }
}





class Map {
    collisionWalls: Vec2[] = [];
    sprite: Pixi.Sprite;

    private constructor() { this.collisionWalls = []; this.sprite = new Pixi.Sprite() }

    static async create(fileName: string): Promise<Map>
    {
        const map = new Map();
        const response = await fetch("/maps/" + fileName);
        const mapJson = await response.json();

        const testMap_image = mapJson.layers.find(l => l.name === "image");
        const testMap_texture = await Pixi.Assets.load("/maps/" + testMap_image?.image as String);
        map.sprite.texture = testMap_texture
        map.sprite.zIndex = -1;

        const collisionObjs = mapJson.layers.find((l: any) => l.name === "collision")?.objects;
        if (!collisionObjs)
        {
            throw new Error("Collision layer not found in map: " + fileName);
        }

        const size = collisionObjs[0].polygon.length;
        for (let i = 0; i < size; i++)
        {
            map.collisionWalls.push(new Vec2(collisionObjs[0].polygon[i].x + collisionObjs[0].x, collisionObjs[0].polygon[i].y + collisionObjs[0].y))
        }

        return map;
    }

    public getWall(): Vec2[]
    {
        return this.collisionWalls;
    }
}




const app = new Pixi.Application();
globalThis.__PIXI_APP__ = app;
await app.init({ background: '#000000ff', resizeTo: window });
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

