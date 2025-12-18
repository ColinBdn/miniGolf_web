import * as Sat from 'sat';
import Vec2 from 'vec2';
import 'pixi.js/math-extras';
import * as Pixi from 'pixi.js';
import * as Utils from './utils'


const debug = false;
let gameContainer: Pixi.Container | undefined = undefined;
let app: Pixi.Application | undefined = undefined;
let deltaTime: number = 0;
let ratio: number = 1;

export function init(_gameContainer: Pixi.Container, _app: Pixi.Application)
{
    gameContainer = _gameContainer;
    app = _app;
}

export function setRatio(_ratio: number)
{
    ratio = _ratio;
}

export function setDeltaTime(_deltaTime: number)
{
    deltaTime = _deltaTime;
}






function pointInPolygon(point: Vec2, polygon: Sat.Polygon)
{
    const points = polygon.calcPoints;
    let inside = false;

    for (let i = 0, j = points.length - 1; i < points.length; j = i++)
    {
        const xi = points[i].x+polygon.pos.x;
        const yi = points[i].y+polygon.pos.y;
        const xj = points[j].x+polygon.pos.x;
        const yj = points[j].y+polygon.pos.y;

        const intersect =
            ((yi > point.y) !== (yj > point.y)) &&
            (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);

        if (intersect)
        {
            inside = !inside;
        }
    }

    return inside;
}

class Object
{
    private position: Vec2 = new Vec2;
    debug_graphics: Pixi.Graphics = new Pixi.Graphics;

    public setPos(x: number, y: number)
    {
        this.position.x = x;
        this.position.y = y;
        this.updatePos();
    }

    public setPosX(x: number)
    {
        this.position.x = x;
        this.updatePos();
    }

    public setPosY(y: number)
    {
        this.position.y = y;
        this.updatePos();
    }

    public getPosRef()
    {
        return this.position;
    }

    public getPosClone()
    {
        return this.position.clone();
    }

    public getPosX()
    {
        return this.position.x;
    }
    public getPosY()
    {
        return this.position.y;
    }

    protected updatePos(): void {}
}


class PolygonObject extends Object
{
    polygon: Sat.Polygon;

    public constructor(points: Vec2[])
    {
        super();
        this.polygon = new Sat.Polygon(new Sat.Vector(0, 0), Utils.vec2ToSatVector_array(points));
        if (debug)
        {
            this.debug_graphics.poly(this.polygon.calcPoints).stroke({width: 3, color: 'red'});
            gameContainer?.addChild(this.debug_graphics)
        }
    }

    protected updatePos(): void
    {
        this.polygon.pos = Utils.vec2ToSatVector(this.getPosClone())
        this.debug_graphics.position = this.getPosClone();
    }
}

class LineObject extends Object
{
    polygon: Sat.Polygon;

    public constructor(start: Vec2, end: Vec2)
    {
        super();
        this.polygon = new Sat.Polygon(new Sat.Vector(0, 0), [Utils.vec2ToSatVector(start), Utils.vec2ToSatVector(end)]);

        if (debug)
        {
            this.debug_graphics.poly([start, end]).stroke({width: 3, color: 'red'});
            gameContainer?.addChild(this.debug_graphics)
        }
    }

    protected updatePos(): void
    {
        this.polygon.pos = Utils.vec2ToSatVector(this.getPosClone())
        this.debug_graphics.position = this.getPosClone();
    }
}

class CircleObject extends Object
{
    circle: Sat.Circle;
    public constructor(pos: Vec2, rad: number)
    {
        super();
        this.circle = new Sat.Circle(Utils.vec2ToSatVector(pos), rad);
        this.setPos(pos.x, pos.y);

        if (debug)
        {
            this.debug_graphics.circle(pos.x, pos.y, rad).stroke({width: 3, color: 'red'});
            gameContainer?.addChild(this.debug_graphics)
        }
    }

    public updatePos(): void
    {
        this.circle.pos = Utils.vec2ToSatVector(this.getPosClone())

        if (debug)
        {
            this.debug_graphics.clear();
            this.debug_graphics.circle(this.getPosX(), this.getPosY(), this.circle.r).stroke({width: 3, color: 'red'});
        }
    }
}


abstract class Ground extends PolygonObject
{
    public abstract updateBall(physics: Physics): void;
}

export class Lake extends Ground
{
    public updateBall(physics: Physics): void
    {
        if (pointInPolygon(physics.ball.getPosRef(), this.polygon))
        {
            physics.ball.velocity.set(0, 0);
            physics.ball.setPos(physics.start.x, physics.start.y);
        }
    }
}

export class Bunker extends Ground
{
    public updateBall(physics: Physics): void
    {
        if (pointInPolygon(physics.ball.getPosRef(), this.polygon))
        {
            physics.ball.frictionMultiplier = 3;
        }
    }
}


export class StraightWall extends LineObject
{
}

export class CircleWall extends CircleObject
{
}



export class Physics {
    straightWall: StraightWall[] = [];
    circleWall: CircleWall[] = [];
    grounds: Ground[] = [];


    ball!: Ball;
    hole!: CircleObject;
    start!: Vec2;
    debug_start: Pixi.Graphics = new Pixi.Graphics();

    debug_ballNormalLine: Pixi.Graphics = new Pixi.Graphics();
    debug_ballVelocityLine: Pixi.Graphics = new Pixi.Graphics();


    onWinCallback: () => void;


    public constructor(ball: Ball, onWinCallback: () => void)
    {
        if (gameContainer == undefined)
        {
            console.log("gameContainer is undefined")
        }

        this.ball = ball;

        if (debug)
        {
            gameContainer?.addChild(this.debug_ballNormalLine);
            gameContainer?.addChild(this.debug_ballVelocityLine);
        }

        this.onWinCallback = onWinCallback;
    }



    public setStart(start: Vec2)
    {
        this.start = start;
        this.debug_start.rect(start.x-20, start.y-20, 40, 40).stroke({ width: 2, color: 'red' });
        this.ball.setPosX(start.x);
        this.ball.setPosY(start.y);
        if (debug) gameContainer?.addChild(this.debug_start);
    }

    public setHole(hole: Utils.Circle)
    {
        this.hole = new CircleObject(new Vec2(hole.pos.x+hole.radius, hole.pos.y+hole.radius), hole.radius);
    }


    public addStraightWall(wall: StraightWall)
    {
        this.straightWall.push(wall)
    }

    public addCircleWall(wall: CircleWall)
    {
        this.circleWall.push(wall)
    }

    public addGround(ground: Ground)
    {
        this.grounds.push(ground)
    }


    public update()
    {
        this.ball.update();
        this.updateCollision();
        this.updateHole();
        
        this.ball.frictionMultiplier = 1;
        this.grounds.forEach(element => {
            element.updateBall(this);
        });
    }


    private updateCollision()
    {
        if (this.ball == null) throw "[ Physics ] ball is not set";
        if (this.start == null) throw "[ Physics ] start is not set";
        if (this.hole == null) throw "[ Physics ] hole is not set";



        this.debug_ballNormalLine.clear();
        this.debug_ballVelocityLine.clear();
        
        const normalizedVelocity = this.ball.velocity.clone().normalize();
        this.debug_ballVelocityLine.moveTo(this.ball.getPosX(), this.ball.getPosY())
                .lineTo(this.ball.getPosX() + normalizedVelocity.x * 100, this.ball.getPosY() + normalizedVelocity.y * 100)
                .stroke({ width: 2, color: 'blue' });
        

        const collidedReponses: Sat.Response[] = [];
                
        this.straightWall.forEach(polygonObj =>
        {
            const response = new Sat.Response();
            const collide = Sat.testPolygonCircle(polygonObj.polygon, this.ball.circle, response);
            if (collide)
            {
                collidedReponses.push(response);
            }
        });

        this.circleWall.forEach(circleObj =>
        {
            const response = new Sat.Response();
            const collide = Sat.testCircleCircle(circleObj.circle, this.ball.circle, response);
            if (collide)
            {
                collidedReponses.push(response);
            }
        }); 


        if (collidedReponses.length>0)
        {
            const bestReponse = collidedReponses.reduce((prev, current) => (prev.overlap > current.overlap) ? prev : current);
            this.debug_ballNormalLine.moveTo(this.ball.getPosX(), this.ball.getPosY())
                    .lineTo(this.ball.getPosX() + bestReponse.overlapN.x * 100, this.ball.getPosY() + bestReponse.overlapN.y * 100)
                    .stroke({ width: 4, color: 'red' });
        
            const angleWithNormal = this.ball.velocity.angleTo(new Vec2(-bestReponse.overlapN.x, -bestReponse.overlapN.y));
            this.ball.velocity.rotate(Math.PI);
            this.ball.velocity.rotate(2*angleWithNormal);
            this.ball.getPosRef().x += bestReponse.overlapV.x;
            this.ball.getPosRef().y += bestReponse.overlapV.y;
        }
    }



    private updateHole()
    {
        if (Sat.testCircleCircle(this.ball.circle, this.hole.circle))
        {
            const dir = this.ball.getPosClone().subtract(this.hole.getPosClone());
            const length = dir.length();
            dir.normalize();

            if (length>1)
            {
                const toSubstract = new Vec2(dir.x, dir.y).multiply(50);
                this.ball.velocity.subtract(toSubstract);
            }
            else
            {
                this.ball.velocity.set(0, 0);
                this.onWinCallback();
            }
        }

    }
}






export class Ball extends CircleObject
{
    ballSprite: Pixi.Graphics;
    dragLineSprite: Pixi.Graphics;
    startClickPos: Vec2;

    velocity: Vec2;
    radius: number = 10;

    clicking: boolean;

    friction = 2;
    frictionMultiplier = 1;
    forceMultiplier = 550;
    maxForce = 175;

    inputEnabled = true;

    onShotCallback: (vx: number, vy: number) => void;

    public constructor(onShotCallback: (vx: number, vy: number) => void)
    {
        super(new Vec2(0, 0), 0);
        this.onShotCallback = onShotCallback;
        this.circle.r = this.radius;

        this.ballSprite = new Pixi.Graphics().circle(0, 0, this.radius).fill('blue');
        this.dragLineSprite = new Pixi.Graphics();
        this.startClickPos = new Vec2();
        this.velocity = new Vec2();
        this.clicking = false;
        this.initBallSprite();
    }

    public update()
    {
        this.getPosRef().add(this.velocity.clone().multiply(deltaTime))
        this.updatePos();

        this.ballSprite.position.set(this.getPosX(), this.getPosY());
        this.velocity.x -= this.friction*this.frictionMultiplier * this.velocity.x * deltaTime;
        this.velocity.y -= this.friction*this.frictionMultiplier * this.velocity.y * deltaTime;
    }

    public shootWithVelocity(velocity: Vec2)
    {
        this.velocity.x = velocity.x;
        this.velocity.y = velocity.y;
        this.onShotCallback(velocity.x, velocity.y);
    }

    private initBallSprite()
    {
        gameContainer?.addChild(this.ballSprite);

        // this.ballSprite.eventMode = 'dynamic';
        app?.stage.on("pointerdown", (e) => this.onStartClicking(e));
        // this.ballSprite.on("pointerupoutside", (e) => this.onStopClicking(e));
        app?.stage.on("pointerup", (e) => this.onStopClicking(e));
        // this.ballSprite.on("globalpointermove", (e) => this.onGlobalMove(e));
    }

    public removeListener()
    {
        app?.stage.off("pointerdown");
        app?.stage.off("pointerup");
    }


    private onGlobalMove(e: Pixi.FederatedPointerEvent)
    {
        this.setPosX(e.x);
        this.setPosY(e.y);
    }

    private onStartClicking(e: Pixi.FederatedPointerEvent)
    {
        if (!this.inputEnabled) return;
        if (this.clicking)
        {
            this.onStopClicking(e);
            return;
        }
        if (this.velocity.length()>8) return;
        this.clicking = true;
        this.startClickPos.x = e.x;
        this.startClickPos.y = e.y;
        app?.stage.on("globalpointermove", (e) => this.onPointerMove(e));
        gameContainer?.addChild(this.dragLineSprite);
    }

    private onPointerMove(e: Pixi.FederatedPointerEvent)
    {
        if (!this.clicking) return;
        this.dragLineSprite.clear();

        const dir = new Pixi.Point((e.x - this.startClickPos.x)/ratio, (e.y - this.startClickPos.y)/ratio);
        var magnitude = dir.magnitude();
        magnitude = Math.min(magnitude, this.maxForce);
        const dirNorm = dir.normalize();

        this.dragLineSprite.moveTo(this.getPosX(), this.getPosY()).lineTo(this.getPosX() + dirNorm.x * magnitude, this.getPosY() + dirNorm.y * magnitude).stroke({ width: 5, color: 0xff0000 })
    }

    private onStopClicking(e: Pixi.FederatedPointerEvent)
    {
        if (!this.clicking) return;
        else this.clicking = false;
        app?.stage.off("globalpointermove");
        this.dragLineSprite.clear();
        gameContainer?.removeChild(this.dragLineSprite);

        const dir = new Vec2((e.x - this.startClickPos.x)/ratio, (e.y - this.startClickPos.y)/ratio);
        var magnitude = dir.length();
        magnitude = Math.min(magnitude, this.maxForce);
        if (magnitude < 4) return;
        const dirNorm = dir.normalize();

        console.log("shooting with force:", magnitude)

        const vx = -dirNorm.x / 100.0 * this.forceMultiplier * magnitude;
        const vy = -dirNorm.y / 100.0 * this.forceMultiplier * magnitude;

        this.velocity.x = vx;
        this.velocity.y = vy;

        this.onShotCallback(vx, vy);
    }
}
