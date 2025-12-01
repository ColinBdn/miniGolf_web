
import Vec2 from 'vec2'
import * as Sat from 'sat';

export class Circle
{
    pos: Vec2 = new Vec2();
    radius: number = 0;

    public constructor(pos: Vec2 = new Vec2(), radius: number = 0)
    {
        this.pos = pos;
        this.radius = radius;
    }
}

export function vec2ToSatVector(vec: Vec2)
{
    return new Sat.Vector(vec.x, vec.y)
}

export function vec2ToSatVector_array(vecs: Vec2[])
{
    return vecs.map(v => new SAT.Vector(v.x, v.y));
}