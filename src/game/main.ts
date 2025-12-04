import * as Pixi from 'pixi.js';
import 'pixi.js/math-extras';

import Map from './map'
import { Circle } from './utils'
import * as Physics from './physics';




class Game {
    maps!: Map[];
    physics!: Physics.Physics;
    ball!: Physics.Ball;
    score = 0;
    
    static async create(): Promise<Game> {
        const game = new Game;
        game.maps = [await Map.create("testMap.json")]

        game.ball = new Physics.Ball(() => game.onShot())
        game.physics = new Physics.Physics(game.ball);
        game.loadMap(0);
        return game;
    }

    private onShot()
    {
        this.score+=1;
        console.log("score:", this.score);
    }

    private loadMap(id: number)
    {
        const ajustX = (app.screen.width - this.maps[id].sprite.width) / 2;
        const ajustY = (app.screen.height - this.maps[id].sprite.height) / 2;
        const map = this.maps[id];
        map.sprite.position.set(ajustX, ajustY);
        gameContainer.addChild(map.sprite);


        this.physics.setStart(map.start.add(ajustX, ajustY, true));
        this.physics.setHole(new Circle(map.hole.pos.add(ajustX, ajustY, true), map.hole.radius));
        
        map.collision_lines.forEach(polygon =>
        {
            const size = polygon.length;
            for (let i = 0; i < size - 1; i++)
            {
                const start = polygon[i].clone().add(ajustX, ajustY);
                const end = polygon[i + 1].clone().add(ajustX, ajustY);
                this.physics.addStraightWall(new Physics.StraightWall(start, end));
            }
            const start = polygon[size - 1].clone().add(ajustX, ajustY);
            const end = polygon[0].clone().add(ajustX, ajustY);
            this.physics.addStraightWall(new Physics.StraightWall(start, end));
        });

        map.collision_circles.forEach(circle =>
        {
            this.physics.addCircleWall(new Physics.CircleWall(circle.pos.add(ajustX+circle.radius, ajustY+circle.radius, true), circle.radius));
        });



        map.waterPolygons.forEach(polygon =>
        {
            const lake = new Physics.Lake(polygon)
            lake.setPos(ajustX, ajustY);
            this.physics.addGround(lake);
        });

        map.bunkerPolygons.forEach(polygon =>
        {
            const bunker = new Physics.Bunker(polygon)
            bunker.setPos(ajustX, ajustY);
            this.physics.addGround(bunker);
        });
    }

    public update()
    {
        this.physics.update();
    }
}







var app: Pixi.Application;
var gameContainer: Pixi.Container;

function handleResize(first: boolean = false)
{
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    var ratio = Math.min(vh/900, vw/600)
    gameContainer.scale.x = ratio;
    gameContainer.scale.y = ratio;
    gameContainer.x = window.innerWidth/2;
    gameContainer.y = window.innerHeight/2;
    if (first)
    {
        gameContainer.pivot.x = window.innerWidth/2;
        gameContainer.pivot.y = window.innerHeight/2;
    }
    Physics.setRatio(ratio)
}

async function startApp()
{
    app = new Pixi.Application();
    globalThis.__PIXI_APP__ = app;
    await app.init({background: "rgb(0, 212, 71)", resizeTo: window });

    document.body.appendChild(app.canvas);
    gameContainer = new Pixi.Container();
    gameContainer.enableRenderGroup()
    app.stage.addChild(gameContainer);
    Physics.init(gameContainer, app);

    handleResize(true);
    window.addEventListener('resize', function()
    {
        handleResize();
    }, true);

    var deltaTime = 0;
    const game = await Game.create();
    console.log("test4");

    app.ticker.add((ticker) => {
        deltaTime = ticker.deltaTime;
        Physics.setDeltaTime(deltaTime)
        game.update();
    });
    console.log("test5");
}

startApp()
