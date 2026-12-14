import assert from "node:assert";
import { readinessScore, goBagPlan, rankShelters, emergencyCard, distanceKm } from "../src/siaga.js";
assert.equal(readinessScore({goBag:true,titikKumpul:true,kontakDarurat:true,jalurEvakuasi:true,dokumenDigital:true,latihan:true}).score,100);
assert.equal(readinessScore({}).level,"Rentan");
assert.equal(readinessScore({goBag:true}).nextActions[0],"titikKumpul");
const plan=goBagPlan({people:4,days:3,carriers:2});
assert.equal(plan.items.find(i=>i.id==="air").qty,36);
assert.ok(plan.totalWeightKg>0);
assert.throws(()=>goBagPlan({people:0}));
assert.ok(distanceKm({lat:-6.2,lng:106.8},{lat:-6.3,lng:106.9})>10);
const ranked=rankShelters({lat:-6.2,lng:106.8},[
 {name:"Dekat tapi banjir",lat:-6.21,lng:106.81,capacity:100,occupied:10,unsafeFor:["banjir"]},
 {name:"Aman",lat:-6.25,lng:106.85,capacity:100,occupied:10,unsafeFor:[]}],"banjir");
assert.equal(ranked[0].name,"Aman");
assert.ok(emergencyCard({family:"Rifqi",members:["Nadia"],meetingPoint:"Balai RT",contact:"08xx",bloodTypes:{Nadia:"O"}}).includes("gol. darah O"));
console.log("senja-siaga: 8/8 tests passed");
