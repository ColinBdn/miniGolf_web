import * as Pixi from 'pixi.js';
import 'pixi.js/math-extras';
import Map from './map'
import { Circle } from './utils'
import * as Physics from './physics';
import Vec2 from 'vec2';




function redirectWithPost(url: string, data: Record<string, unknown>)
{
    const form = document.createElement("form");
    form.method = "POST";
    form.action = url;

    Object.entries(data).forEach(([key, value]) =>
    {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = JSON.stringify(value);
        form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
}


class Game {
    maps!: Map[];
    physics!: Physics.Physics;
    ball!: Physics.Ball;

    currentLevel = 1;
    scores!: any[];
    startTime = 0;

    scoreText!: Pixi.Text;
    scoreBox!: Pixi.Graphics;
    scoreBoxFirstRender!: boolean;
    scoreFirstScreenWidth = 0;
    scoreFirstScreenHeight = 0;

    isReplay!: boolean;
    replayData!: any;
    replayIndex = 0;
    recordedReplay!: any[];
    levelReplayStartTime = 0;
    replayUsername!: any;
    
    static async create(isReplay = false, replayData: any = null, replayUsername: any = null): Promise<Game> {
        const game = new Game;

        game.isReplay = isReplay;
        game.replayData = replayData;
        game.recordedReplay = [];
        game.replayUsername = replayUsername;

        game.maps = [await Map.create("map1.json"), await Map.create("map2.json"), await Map.create("map3.json"), await Map.create("map4.json")]
        // game.maps = [await Map.create("map1.json")]

        game.ball = new Physics.Ball((vx: number, vy: number) => game.onShot(vx, vy))
        game.physics = new Physics.Physics(game.ball, () => game.onWin());
        game.scoreText = new Pixi.Text();
        game.scoreBox = new Pixi.Graphics({label: "textBox"});
        game.scores = [];
        game.scoreBoxFirstRender = true;

        gameContainer.addChild(game.scoreBox);
        gameContainer.addChild(game.scoreText);
        
        game.initScoreText();
        game.loadLevel(game.currentLevel)
        return game;
    }


    public update()
    {
        if (this.startTime == 0) this.levelReplayStartTime = performance.now();
        if (this.startTime == 0) this.startTime = performance.now();

        if (this.isReplay && this.replayIndex < this.replayData.shots.length)
        {
            const shot = this.replayData.shots[this.replayIndex];
            if (shot.level === this.currentLevel)
            {
                const elapsed = (performance.now() - this.levelReplayStartTime) / 1000;
                const ballStopped = this.ball.velocity.length() < 0.05;
                if (elapsed >= shot.t && ballStopped)
                {
                    this.ball.shootWithVelocity( new Vec2(shot.force.x, shot.force.y) );
                    this.replayIndex++;
                }
            }
        }

        const levelIndex = this.currentLevel-1
        this.scores[levelIndex]["time"] = (performance.now() - this.startTime)/1000
        this.scores[levelIndex]["score"] = Math.round((50/(this.scores[levelIndex]["nbShot"] + this.scores[levelIndex]["time"]/15))*100)/100
        this.updateScore();
    }


    private loadLevel(num: number)
    {
        gameContainer?.removeChildren()
        gameContainer.addChild(this.scoreBox);
        gameContainer.addChild(this.scoreText);
        this.ball = new Physics.Ball((vx: number, vy: number) => this.onShot(vx, vy))
        if (this.isReplay) this.ball.inputEnabled = false;
        this.physics = new Physics.Physics(this.ball, () => this.onWin());
        this.loadMap(num-1);
        this.scores.push({"level":num, "nbShot":0, "time":0, "score":100});
        this.startTime = 0;
        this.levelReplayStartTime = 0;
        this.updateScore();
    }

    private onShot(vx: number, vy: number)
    {
        if (!this.isReplay)
        {
            this.recordedReplay.push({
                level: this.currentLevel,
                t: (performance.now() - this.startTime) / 1000,
                force: { x: vx, y: vy }
            });
        }

        this.scores[this.currentLevel-1]["nbShot"] += 1;
        this.updateScore();
    }

    private onWin()
    {
        this.currentLevel +=1
        if (this.currentLevel >= this.maps.length)
        {
            this.handleGameFinished();
        }
        else
        {
            this.loadLevel(this.currentLevel)
        }
    }

    private handleGameFinished()
    {
        const total = {"time":0, "nbShot":0, "score":0}
        
        this.scores.forEach(score => {
            total["time"] += score["time"];
            total["nbShot"] += score["nbShot"];
            total["score"] += score["score"];
        });

        const url = "/game/recap.php";
        redirectWithPost(url, {
            rounds: this.scores,
            total: total,
            replay: {
                version: 1,
                shots: this.recordedReplay
            },
            isReplay: this.isReplay ? 1 : 0,
            replayUsername: this.replayUsername
        });
    }

    private updateScore()
    {
        let text = "";
        let i = 0
        this.scores.forEach(score => {
            if (this.scoreBoxFirstRender) console.log(score[1])
            text += "level " + score["level"] + "\n";
            text += "   - nbShot: " + score["nbShot"] + "\n";
            text += "   - time: " + score["time"].toFixed(2) + "\n";
            text += "   - score: " + score["score"].toFixed(2);
            i++
            if (i<this.scores.length) text += "\n\n"
        });


        this.scoreText.text = text;

        const textWidth = this.scoreText.width;
        const textHeight = this.scoreText.height;
        const boxWidth = textWidth+30;
        const boxHeight = textHeight+30;

        this.scoreBox.clear();
        const ajustX = (this.scoreFirstScreenWidth-boxWidth) / 2;
        const ajustY = (this.scoreFirstScreenHeight-boxHeight) / 2;

        this.scoreBox.roundRect(ajustX-600, ajustY, boxWidth, boxHeight, 16).fill("#202020CC");
        
        this.scoreText.position.x = ajustX-600+(boxWidth-textWidth)/2;
        this.scoreText.position.y = ajustY+(boxHeight-textHeight)/2;

        this.scoreBoxFirstRender = false;
    }

    public initScoreText()
    {
        this.scoreText.text = ""
        this.scoreText.style = {
                fill: '#ffffff',
                fontSize: 24,
                fontFamily: 'roboto',
                lineHeight: 35
            };

        this.scoreText.anchor = 0.0;
        this.scoreText.resolution = 2;

        this.scoreFirstScreenWidth = app.screen.width;
        this.scoreFirstScreenHeight = app.screen.height;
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


}







var app: Pixi.Application;
var gameContainer: Pixi.Container;
var ratio = 0;

function handleResize(first: boolean = false)
{
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    ratio = Math.min(vh/900, vw/600)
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

    await Pixi.Assets.load({
        src: '/fonts/Roboto-Regular.ttf',
        data: {
            family: 'roboto',
        }
    });

    document.body.appendChild(app.canvas);
    gameContainer = new Pixi.Container();
    gameContainer.enableRenderGroup()
    app.stage.addChild(gameContainer);
    Physics.init(gameContainer, app);

    handleResize(true);
    window.addEventListener('resize', function()
    {
        handleResize();
        // game.updateScore(); 
    }, true);



    function getQueryParam(name: string): string | null
    {
        return new URLSearchParams(window.location.search).get(name);
    }

    const isReplay = getQueryParam("replay") === "1";
    const replayUsername = getQueryParam("replayUsername");
    const replayDataParam = getQueryParam("data");
    const replayData = replayDataParam ? JSON.parse(decodeURIComponent(replayDataParam)) : null;

    const game = await Game.create(isReplay, replayData, replayUsername);

    const FIXED_DT = 1 / 120;
    let accumulator = 0;

    app.ticker.add((ticker) => {
        game.update();
        accumulator += ticker.elapsedMS / 1000;
        while (accumulator >= FIXED_DT)
        {
            Physics.setDeltaTime(FIXED_DT);
            game.physics.update();
            accumulator -= FIXED_DT;
        }
    });
}

startApp()
