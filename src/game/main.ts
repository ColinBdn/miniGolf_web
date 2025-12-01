import * as Pixi from 'pixi.js';
import 'pixi.js/math-extras';

import Map from './map'
import { Circle } from './utils'
import * as Physics from './physics';





class Game {
    maps!: Map[];
    physics!: Physics.Physics;

    static async create(): Promise<Game> {
        const game = new Game;
        game.maps = [await Map.create("testMap.json")]
        game.physics = new Physics.Physics();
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
                this.physics.addStraightWall(new Physics.StraightWall(start, end));
            }
            const start = polygon[size - 1].clone().add(ajustX, ajustY);
            const end = polygon[0].clone().add(ajustX, ajustY);
            this.physics.addStraightWall(new Physics.StraightWall(start, end));
        });

        // map.bunkerPolygons.forEach(polygon =>
        // {
        //     const size = polygon.length;
        //     for (let i = 0; i < size - 1; i++)
        //     {
        //         const start = polygon[i].clone().add(ajustX, ajustY);
        //         const end = polygon[i + 1].clone().add(ajustX, ajustY);
        //         this.physics.addBunkerPolygon(start, end);
        //     }
        //     const start = polygon[size - 1].clone().add(ajustX, ajustY);
        //     const end = polygon[0].clone().add(ajustX, ajustY);
        //     this.physics.addBunkerPolygon(start, end);
        // });

        // map.waterPolygons.forEach(polygon =>
        // {
        //     const size = polygon.length;
        //     for (let i = 0; i < size - 1; i++)
        //     {
        //         const start = polygon[i].clone().add(ajustX, ajustY);
        //         const end = polygon[i + 1].clone().add(ajustX, ajustY);
        //         this.physics.addWaterLine(start, end);
        //     }
        //     const start = polygon[size - 1].clone().add(ajustX, ajustY);
        //     const end = polygon[0].clone().add(ajustX, ajustY);
        //     this.physics.addWaterLine(start, end);
        // });


        map.collision_circles.forEach(circle =>
        {
            this.physics.addCircleWall(new Physics.CircleWall(circle.pos.add(ajustX+circle.radius, ajustY+circle.radius, true), circle.radius));
        });

        this.physics.setStart(map.start.add(ajustX, ajustY, true));
        this.physics.setHole(new Circle(map.hole.pos.add(ajustX, ajustY, true), map.hole.radius));
    }

    public update()
    {
        this.physics.update();
    }
}











const app = new Pixi.Application();
globalThis.__PIXI_APP__ = app;
await app.init({ background: "rgb(0, 212, 71)", resizeTo: window });
document.body.appendChild(app.canvas);
const gameContainer = new Pixi.Container();
app.stage.addChild(gameContainer);
Physics.init(gameContainer, app)



var deltaTime = 0;
const game = await Game.create();

app.ticker.add((ticker) => {
    deltaTime = ticker.deltaTime;
    Physics.setDeltaTime(deltaTime)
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

