
function levelsName(levelId) {
    let levels = ["Stereo Madness", "Back On Track", "Polargeist", "Dry Out", "Base After Base", "Can't Let Go", "Jumper",
         "Time Machine", "Cycles", "Xstep", "Clutterfunk", "Theory Of Everything", "Electroman Adventures", "Clubstep", "Electrodynamix",
        "Hexagon Force", "Blast Processing", "Theory of Everything 2", "Geometrical Dominator", "Deadlocked", "Fingerdash", "Dash"]
    return levels[levelId]
}
function getCompletionEffects() {
    let effect = [
        new Decimal(1.5).pow(player.level.coins[0]+1),
        new Decimal(10).mul((player.level.coins[1]*1.5)+1),
        new Decimal(2).mul((player.level.coins[2]*0.85)+1)
    ]
    return effect
}
function getCompletionRewards() {
    let effect = getCompletionEffects()
    let rewards = [
        `[Stereo Madness] | Increase orb gain by x${format(effect[0])} `,
        `[Back On Track] | Increase gold chance by x${format(effect[1])} `,
        `[Polargeist] | Increase global progression speed by x${format(effect[2])}`
    ]
    let table=``
    for (i=0;i<player.level.maxLevelId;i++) {
        if (i<=player.level.maxLevelId && player.level.completion[i]==true) table+=`${rewards[i]} [${format(player.level.coins[i],0)}/${maxCoinInformation(i)} coins]<br>`
    }
    return table
}
function levelDifficulty(levelId) {
 let diffs = [1,2,3,4,5,6,7,8,9,10,11,12,10,14,12,12,10,14,10,15,12,12]
 return diffs[levelId]
}
function saveCoinInformation(levelId, check=false) {
    if (check==true) {
       if (player.level.coins[levelId]<3) player.level.coins[levelId] = player.level.coins[levelId]+1
    }
    return player.level.coins[levelId]
}
function maxCoinInformation(levelId) {
    let coins = [3,3,3,3,3,3,3,
        3,3,3,3,3,3,3,
        3,3,3,3,3,3,3,3]
    return coins[levelId]
}
function levelLength(levelId) {
    let length = [85,81,94,83,84,83,86,96,81,84,95,94,93,86,81,89,99,91,102,104,87,94]
    return length[levelId]
}
function levelDiffIncrease(levelId) {
    let length = [1.15,1.25,1.35,1.5,1.6,1.75,1.9,2.2,2.5,3,3.35,3.5,4,7,6.2,5,3.5,7.5,5.2,8.5,6,6.25]
    return length[levelId]
}
function levelDiffName(levelId) {
    let levelDiff = levelDifficulty(levelId)
    let names = ["Auto","Easy","Easy","Normal","Normal","Hard","Hard","Harder","Harder","Harder",
        "Insane","Insane","Insane","Easy Demon","Easy Demon","Medium Demon","Hard Demon","Insane Demon","Extreme Demon", "Disaster Demon","Miracle Demon", 
        "Catastrophe Demon", "Slaughter Demon", "Planetary Demon", "Universe Demon", "Complex Universe Demon", "Multiverse Demon", "Complex Multiverse Demon", "Composite Void Demon",
         "Transcendal Cube Demon", "Omniverse Demon", "The Outside Demon", "The Mainframe Demon", "Transvoid Demon", "The Anti-void Demon", "The King's Realm Demon", "Metaverse Demon", "String Demon", "The Web Demon", "The Grand Being", "The Architect", "All-Seer", "The Irrational", "The Complex Irrational", "The Undefinable"]
        return names[levelDiff] + ` [${levelDiff}★] `
        }
addLayer("level", {
    name: "Levels Menu", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "L", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, 
    previousTab: "",
    leftTab: false,// Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
        difficulty: new Decimal(1),
        difficultyIncrease: new Decimal(1.15),
        levelLength: new Decimal(50),
        attemptTime: new Decimal(0),
        attempts: new Decimal(0),
        levelId: 0,
        holeTier: 0,
        orbHoleSize: 0,
        polarity: new Decimal(0),
        maxLevelId: 0,
        matter: new Decimal(0),
        loseCheckTimer: 0,
        currentRoll: 0,
        currentCoins: 0,
        coins: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
        completion: [false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false]
    }},
    color: "#00fff2ff",
    requires: new Decimal(0), // Can be a function that takes requirement increases into account
    resource: "reset points", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() {
        let mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    getOrbHoleEffect() {
        let eff = new Decimal(0)
        let size = new Decimal(tmp.level.getOrbHoleSize)
        eff = size.max(1).mul(1.35)
        if (player.level.holeTier>=2) eff = eff.mul(3)
        return eff
    },
    getOrbHoleT2Effect() {
        let eff = new Decimal(0)
        let size = new Decimal(tmp.level.getOrbHoleSize)
        eff = size.max(1).div(1.85).root(1.115)
        if (player.level.holeTier>=2) eff = eff.mul(3)
        return eff
    },
    getOrbHoleGrav() {
        let pull = new Decimal(0)
        if (player.level.buyables[14].gte(1)) pull = pull.add(buyableEffect('level',14))
        return pull
    },
    matterGain() {
        let gain = new Decimal(0)
        let grav = tmp.level.getOrbHoleGrav
        if (grav.gt(0)) gain = grav.mul(player.level.attemptTime.div(60).add(1).pow(1.15)).mul(grav.div(5).add(1))
        if (player.level.holeTier>=2) gain = gain.mul(2)
        return gain
    },
    getTierHoleReq() {
        let req = new Decimal(15)
        req = req.mul((player.level.holeTier**2)+1)
        return req
    },
    getOrbHoleSize() {
        let size = new Decimal(0)
        if (player.level.buyables[13].gte(1)) size+=(buyableEffect('level',13))
        return size
    },
    getPolarityGain() {
        let eff = new Decimal(0)
        if (player.points.gt(0)) eff = player.points.max(1).pow(0.8578).mul(1.5)
        return eff
    },
    completionSpeed() {
        let speed = new Decimal(1)
        if (hasUpgrade('level',14)) speed = speed.mul(upgradeEffect('level',14))
         if (player.level.buyables[12].gte(1)) speed = speed.mul(buyableEffect('level',12).eff)
        if (player.level.holeTier>=3) speed = speed.mul(10)
        if (player.level.maxLevelId>=3) speed = speed.mul(getCompletionEffects()[2])
        return speed
    },
    getTickLoseIncrease() {
        let tick = new Decimal(0)
        tick = player.level.attemptTime.max(1).pow(0.5).mul(levelDiffIncrease(player.level.levelId))
        if (hasUpgrade('level',11)) tick = tick.sub(upgradeEffect('level',11))
        return tick
    },
    getLoseChance() {
        let chance = 0
        chance=(((player.level.attemptTime/levelLength(player.level.levelId))))*(levelDifficulty(player.level.levelId))
        if (hasUpgrade('level',13)) chance = chance/(upgradeEffect('level',13))
        chance=chance*tmp.level.getTickLoseIncrease
        if (player.level.buyables[11].gte(2)) chance=chance/(buyableEffect('level',11).eff2)
        if (player.level.holeTier>=1) chance = chance/tmp.level.getOrbHoleT2Effect
        return chance
    },
    getCoinChance() {
        let chance = tmp.level.getLoseChance*100
        coinChance = Math.pow(chance,0.55)/(levelDifficulty(player.level.levelId)>2?levelDifficulty(player.level.levelId)**levelDifficulty(player.level.levelId)**2:levelDifficulty(player.level.levelId)**2)
        coinChance = coinChance-(coinChance/1.05)
        if (player.level.buyables[12].gte(2)) coinChance = coinChance*(buyableEffect('level',12).eff2)
        if (player.level.maxLevelId>=2) coinChance = coinChance*(getCompletionEffects()[1])
        return coinChance/100
    },
    getOrbMax() {
        let total = new Decimal(0)
        total = new Decimal(10).mul(levelDifficulty(player.level.levelId)).mul((levelLength(player.level.levelId)/60)).mul(saveCoinInformation(player.level.levelId)+1)
        if (hasUpgrade('level',12)) total = total.mul(upgradeEffect('level',12))
        if (player.level.maxLevelId==1) total = total.mul(getCompletionEffects()[0])
        if (player.level.buyables[11].gte(1)) total = total.mul(buyableEffect('level',11).eff)
        if (player.level.buyables[11].gte(3)) total = total.pow(buyableEffect('level',11).eff3)
        if (player.level.levelId==2) total = total.mul(tmp.level.getOrbHoleEffect)

        return total
    },
    getOrbGain() {
        let eff = new Decimal(0)
        let totalOrbs = tmp.level.getOrbMax
        let timer =player.level.attemptTime

        let progress = timer.div(levelLength(player.level.levelId))
        eff = progress.mul(totalOrbs).min(totalOrbs)
        return eff
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "p", description: "P: Reset for prestige points", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    buyables: {
    11: {
        unlocked() {return player.level.levelId==1},
        purchaseLimit: 3,
        cost(x) { return new Decimal(50).mul(new Decimal(12).pow(x)) },
        title() {return "Learn Pads Mechanics"},
        effect(x) {
            let eff = new Decimal(1)
            let eff2 = new Decimal(1)
            let eff3 = new Decimal(0)
            eff = Decimal.pow(5.76,x.gte(2)?x.div(1.5):x)
            eff2 = Decimal.pow(2.34,x.gte(3)?x.mul(player.level.attemptTime.max(1).log10().max(1).div(1.25)):x.mul(player.level.attemptTime.max(1).log10()))
            eff3 = eff3.add(player.level.attempts.max(1).pow(0.000115).max(1))
        if (player.level.buyables[12].gte(3)) {eff = eff.mul(buyableEffect('level',12).eff3)
            eff2 = eff2.mul(buyableEffect('level',12).eff3)
        }
            return {eff:eff,eff2:eff2,eff3:eff3}
        },
        display() { 
            let mainTable = `<b>Cost</b>: ${format(this.cost())} orbs`
            let table=player.level.buyables[11].gt()?`${player.level.buyables[11]} additional bonuses`:`no additional bonuses`
            if (player.level.buyables[11].gte(1)) table += `<br>[+] Increase orb gain and maximum by <span style='color:rgba(252, 252, 0, 1)'>x${format(this.effect().eff)}</span>`
            if (player.level.buyables[11].gte(2)) table += `<br>[+] Reduce lose chance gain by <span style='color:rgba(0, 252, 248, 1)'>/${format(this.effect().eff2)}</span> (based on completion progress)`
            if (player.level.buyables[11].gte(3)) table += `<br>[+] Raise orb gain by <span style='color:rgba(215, 4, 183, 1)'>${format(this.effect().eff3,5)}</span> (based on attempts)`            
            return `You've learned ${format(player.level.buyables[11])} orbs' mechanics, giving you ` +(table)+`<br></br>`+mainTable },
        canAfford() { return player.points.gte(this.cost()) },
        buy() {
            player.points = player.points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
    },
    12: {
        unlocked() {return player.level.levelId==1},
        purchaseLimit: 3,
        cost(x) { return new Decimal(175).mul(new Decimal(9.5).pow(x)) },
        title() {return "Learn Ship Control"},
        effect(x) {
            let eff = new Decimal(1)
            let eff2 = new Decimal(1)
            let eff3 = new Decimal(1)
            eff = new Decimal(1.5).mul(x.max(1).pow(0.767).mul(1.35))
            eff2 = Decimal.pow(2.14,x.mul(player.level.attemptTime.max(1).log10().max(1).log2().pow(0.155).mul(player.level.attempts.max(1).pow(0.15).add(1))))
            eff3 = eff3.add(player.level.attempts.div(100).add(1)).mul(1.35)
            return {eff:eff,eff2:eff2,eff3:eff3}
        },
        display() { 
            let mainTable = `<b>Cost</b>: ${format(this.cost())} orbs`
            let table=player.level.buyables[12].gt()?`${player.level.buyables[12]} additional bonuses`:`no additional bonuses`
            if (player.level.buyables[12].gte(1)) table += `<br>[+] Increase completion speed by <span style='color:rgba(252, 252, 252, 1)'>x${format(this.effect().eff)}</span>`
            if (player.level.buyables[12].gte(2)) table += `<br>[+] Increase coins chance by <span style='color:rgba(252, 252, 252, 1)'>x${format(this.effect().eff2)}</span> (based on progress and attempts)`
            if (player.level.buyables[12].gte(3)) table += `<br>[+] Increase effects of Pads' effects by <span style='color:rgba(252, 252, 252, 1)'>x${format(this.effect().eff3)}</span> (excluding 3rd effect)`            
            return `You've mastered ${format((player.level.buyables[12]/3)*100)}% of ship parts of the level, giving you ` +(table)+`<br></br>`+mainTable },
        canAfford() { return player.points.gte(this.cost()) },
        buy() {
            player.points = player.points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
    },
    13: {
        unlocked() {return player.level.levelId==2},
        cost(x) { return new Decimal(15).mul(new Decimal(13.5).pow(x)) },
        title() {return "Gigantize Orb Hole"},
        effect(x) {
            let eff = new Decimal(1)
            eff = new Decimal(1.5).mul(x.pow(0.367).mul(1.75).pow(1.013))
            if (player.level.buyables[15].gte(1)) eff = eff.add(buyableEffect('level',15))
            return eff
        },
        style() {
            return {
                'height':'75px',
                'background-color':'black',
                'color':'white',
                'border-radius':'0.6pc',
                'border-color':'white'
            }
          },
        display() { 
            let mainTable = `<b>Cost</b>: ${format(this.cost())} polarity`
            let table=``
            if (player.level.buyables[13].gte(0)) table += `<br>Increase orb hole size by +${format(this.effect())}`          
            return (table)+`<br></br>`+mainTable },
        canAfford() { return player.level.polarity.gte(this.cost()) },
        buy() {
            player.level.polarity = player.level.polarity.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
    },
    14: {
        unlocked() {return player.level.levelId==2},
        cost(x) { return new Decimal(150).mul(new Decimal(13.5).pow(x)) },
        title() {return "Improve Orb Hole"},
        effect(x) {
            let eff = new Decimal(1)
            eff = new Decimal(0.5).mul(x.pow(0.367).mul(1.25).pow(1.113))
            if (player.level.buyables[15].gte(1)) eff = eff.add(buyableEffect('level',15))
            return eff
        },
        style() {
            return {
                'height':'75px',
                'background-color':'black',
                'color':'white',
                'border-radius':'0.6pc',
                'border-color':'white'
            }
          },
        display() { 
            let mainTable = `<b>Cost</b>: ${format(this.cost())} polarity`
            let table=``
            if (player.level.buyables[13].gte(0)) table += `<br>Increase orb hole gravitational pull by +${format(this.effect())}`          
            return (table)+`<br></br>`+mainTable },
        canAfford() { return player.level.polarity.gte(this.cost()) },
        buy() {
            player.level.polarity = player.level.polarity.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
    },
    15: {
        unlocked() {return player.level.levelId==2},
        cost(x) { return new Decimal(17).mul(new Decimal(3).pow(x).mul(x.gte(8)?x:1)) },
        title() {return "Overall Boost"},
        effect(x) {
            let eff = new Decimal(1)
            eff = new Decimal(1.65).pow(x).mul(1.5)
            return eff
        },
        style() {
            return {
                'height':'75px',
                'background-color':'black',
                'color':'white',
                'border-radius':'0.6pc',
                'border-color':'white'
            }
          },
        display() { 
            let mainTable = `<b>Cost</b>: ${format(this.cost())} matter`
            let table=``
            if (player.level.buyables[13].gte(0)) table += `<br>Increase all previous buyables by +${format(this.effect())}`          
            return (table)+`<br></br>`+mainTable },
        canAfford() { return player.level.matter.gte(this.cost()) },
        buy() {
            player.level.matter = player.level.matter.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
    },
},
    upgrades: {
    11: {
        title() {return "Learn Jumping"},
        unlocked() {return player.level.levelId==0},
        description() {return "Decrease lose chance increase based on lost attempts and current attempt time."},
        effect() {
            let eff = new Decimal(1)
            eff = player.level.attempts.max(1).pow(0.65).mul(player.level.attemptTime/levelLength(player.level.levelId))
            eff = softcap(eff, new Decimal(1.5), 0.75)
            if (player.level.maxLevelId>=1) eff = softcap(eff, new Decimal(0.5), 0.75)
            return eff
        },
        effectDisplay() {return "-"+format(this.effect(),2)},
        cost: new Decimal(5),
        currencyDisplayName: 'orbs',
        currencyInternalName: 'points',
    },
    12: {
        title() {return "Understand Cube Mechanics"},
        unlocked() {return player.level.levelId==0&&hasUpgrade('level',11)},
        description() {return "Increase orb gain and maximum based on current progress based on lost attempts."},
        effect() {
            let eff = new Decimal(1)
            eff = player.level.attempts.max(1).pow(0.35)
            return eff
        },
        effectDisplay() {return "x"+format(this.effect(),2)},
        cost: new Decimal(20),
        currencyDisplayName: 'orbs',
        currencyInternalName: 'points',
    },
    13: {
        title() {return "Understand Ship Mechanics"},
        unlocked() {return player.level.levelId==0&&hasUpgrade('level',12)},
        description() {return "Reduce lost chance before increase based on current progress, lost attempts and orbs."},
        effect() {
            let eff = new Decimal(1)
            eff = player.level.attempts.max(1).pow(0.95).div(1.5).mul(player.level.attemptTime/levelLength(player.level.levelId)).add(1)
            eff = eff.mul(player.points.max(1).log10())
            return eff
        },
        effectDisplay() {return "x"+format(this.effect(),2)},
        cost: new Decimal(100),
        currencyDisplayName: 'orbs',
        currencyInternalName: 'points',
    },
    14: {
        title() {return "Learn the whole level"},
        unlocked() {return player.level.levelId==0&&hasUpgrade('level',13)},
        description() {return "Increase completion speed based on current progress, lost attempts and orbs."},
        effect() {
            let eff = new Decimal(1)
            eff = player.level.attempts.max(1).pow(0.25).div(3.5).mul(player.level.attemptTime/levelLength(player.level.levelId)).add(1)
            eff = eff.mul(player.points.max(1).log10())
            return eff
        },
        effectDisplay() {return "x"+format(this.effect(),2)},
        cost: new Decimal(125),
        currencyDisplayName: 'orbs',
        currencyInternalName: 'points',
    },
},
    clickables: {
    11: {
        display() {return "<h2><</h2>"},
        canClick() {return player.level.levelId>0},
        onClick() {
           if (player.level.levelId>0) player.level.levelId -= 1
            player.points = new Decimal(0)    
           player.level.upgrades = []
           player.level.buyables[11] = new Decimal(0)
           player.level.buyables[12] = new Decimal(0)
           tmp.level.getOrbHoleSize=new Decimal(0)
           tmp.level.getOrbHoleGrav = new Decimal(0)
           player.level.polarity = new Decimal(0)
           player.level.matter = new Decimal(0)
           player.level.holeTier = 0
           player.level.buyables[13] = new Decimal(0)
           player.level.buyables[14] = new Decimal(0)
           player.level.buyables[15] = new Decimal(0)
        },
        style() {
            return {
                'min-height':'25px',
                'width':'50px'
            }
        },
    },
    12: {
        display() {return "<h2>></h2>"},
        canClick() {return player.level.levelId<player.level.maxLevelId},
        onClick() {
           if (player.level.levelId<player.level.maxLevelId) player.level.levelId += 1
            player.points = new Decimal(0)
           player.level.buyables[11] = new Decimal(0)
           player.level.buyables[12] = new Decimal(0)    
           player.level.upgrades = []
           tmp.level.getOrbHoleSize=new Decimal(0)
           tmp.level.getOrbHoleGrav = new Decimal(0)
           player.level.polarity = new Decimal(0)
           player.level.matter = new Decimal(0)
           player.level.holeTier = 0
           player.level.buyables[13] = new Decimal(0)
           player.level.buyables[14] = new Decimal(0)
           player.level.buyables[15] = new Decimal(0)
        },
        style() {
            return {
                'min-height':'25px',
                'width':'50px'
            }
        },
    },
    13: {
        title() {return "<h2>></h2>"},
        display() {return `Increase orb gain by ${format(this.effect())} using all of your polarity to increase the effect. <br>`},
        canClick() {return player.level.levelId<player.level.maxLevelId},
        effect() {
            let eff = new Decimal(1)
            return eff
        },
        onClick() {
            let eff = new Decimal(0)
            eff = player.level.polarity.max(1).pow(0.75).mul(2)
            this.effect() = eff
        },
        style() {
            return {
                'min-height':'150px',
                'width':'150px'
            }
        }
    }
},
    update(diff) {
        if (new Decimal(tmp.level.getOrbHoleSize).gte(tmp.level.getTierHoleReq)&&player.level.holeTier==2) {
            player.level.holeTier=3
        }
        if (new Decimal(tmp.level.getOrbHoleSize).gte(tmp.level.getTierHoleReq)&&player.level.holeTier==1) {
            player.level.holeTier=2
        }
        if (new Decimal(tmp.level.getOrbHoleSize).gte(tmp.level.getTierHoleReq)&&player.level.holeTier==0) {
            player.level.holeTier=1
        }
        player.level.matter = player.level.matter.add(tmp.level.matterGain.times(diff))
        if (player.level.levelId==2&&player.points.gte(0)) {
            let temp = player.points
            player.points = player.points.sub(tmp.level.getPolarityGain.mul(diff)).max(0)
            player.level.polarity = player.level.polarity.add(tmp.level.getPolarityGain.mul(diff))
        }
        player.level.attemptTime = player.level.attemptTime.add(tmp.level.completionSpeed.mul(diff)).min(levelLength(player.level.levelId))
        player.level.loseCheckTimer += diff
       if (player.level.loseCheckTimer>=1){ 
        player.level.currentRoll = 1
            roll = Math.random()
            player.level.currentRoll = Math.min(roll,player.level.currentRoll)
        player.level.loseCheckTimer = 0
            if (player.level.currentRoll<tmp.level.getLoseChance) {
            player.points = player.points.add(tmp.level.getOrbGain)
            player.level.attemptTime = new Decimal(0)
            player.level.attempts = player.level.attempts.add(1)
    
        }
            if (player.level.currentRoll<tmp.level.getCoinChance) {
                saveCoinInformation(player.level.levelId, true)
        }
    }
        if (player.level.attemptTime.gte(levelLength(player.level.levelId))) {
            player.level.attemptTime = new Decimal(0)
            player.level.attempts = new Decimal(0)
            if (player.level.levelId>=player.level.maxLevelId)player.level.maxLevelId = player.level.levelId+1
            player.level.completion[player.level.levelId] = true
        }
    tmp.level.getLoseChance
    },
        tabFormat: {
            "Main": {
                content:[
                     ["column", [
                        ["display-text", function() {return `<span if="player.points.lt('1e1000')"  class="overlayThing">You have </span><h2 class="overlayThing" id="points">${format(player.points)}</h2> orbs<br><hr><br><h3>Level Information</h3><hr><br>`+(player.level.completion[player.level.levelId]?"<span style='color: lime'>[Completed] </span>":"<span style='color: red'>[Uncompleted] </span>")+ ` | ${levelsName(player.level.levelId)} | Difficulty [${levelDiffName(player.level.levelId)}] | Level Length [${formatTime(levelLength(player.level.levelId))}] | Difficulty Increase Multiplier [${levelDiffIncrease(player.level.levelId)}]<br>| Coins [${saveCoinInformation(player.level.levelId)}/${maxCoinInformation(player.level.levelId)}] |<br><br><hr><br><h3>Completion Information<h3><hr>`}],
                        ["display-text",function() { return `<br>Attempt ${player.level.attempts.add(1)}. Current Roll: 1 in ${format(1/player.level.currentRoll,4)} (${formatSmall(player.level.currentRoll*100,8)}%). Current progress: ${format((player.level.attemptTime/levelLength(player.level.levelId))*100)}%, which:<br> <span style='color: red' >[-] increases lose chance increase by ${format(tmp.level.getTickLoseIncrease)}</span><br><span style='color: lime'>[+] gives you ${format(tmp.level.getOrbGain,2)}/${format(tmp.level.getOrbMax,2)} orbs on finishing current attempt</span><br> Lose Chance: ${format(tmp.level.getLoseChance*100,2)}%, Golden Coin Chance: ${format(tmp.level.getCoinChance*100,2)}%`}],
                        ["row",[['clickable',[11]],"blank", ['display-text',function() {return `Level ${player.level.levelId+1}/${player.level.maxLevelId+1}`}],"blank",['clickable',[12]]]],
                         "blank",
                         ["display-text", function() {return `<hr><br><h3>Orb Upgrades (Current Level)</h3><hr>`}],
                         "blank",
                        "buyables",
                         ["display-text", function() { 
                            let table=`<br>You have <h3 style='color: rgba(214, 250, 70, 1)'>${format(player.level.polarity)}</h3> polarity, which can be obtained by draining your orbs<br>
                            Your Orb Hole Size is <h3 style='color: rgba(255, 68, 0, 1)'>${format(tmp.level.getOrbHoleSize)} mass of sun</h3>, which boosts your orb gain by 
                            <h3 style='color: rgba(103, 255, 38, 1)'>x${format(tmp.level.getOrbHoleEffect)}</h3>`+(player.level.holeTier==3?` and also reduces lose chance by <h3 style='color: rgba(103, 255, 38, 1)'>/${format(tmp.level.getOrbHoleT2Effect)}</h3>,
                            <br>additionally multiplying previous effects by <h3 style='color: rgba(103, 255, 38, 1)'>x${format(3,2)}</h3> 
                            and matter gain by <h3 style='color: rgba(103, 255, 38, 1)'>x${format(2,2)}</h3> and progression speed by <h3 style='color: rgba(103, 255, 38, 1)'>x${format(5,2)}</h3>`:player.level.holeTier==2?` and also reduces lose chance by <h3 style='color: rgba(103, 255, 38, 1)'>/${format(tmp.level.getOrbHoleT2Effect)}</h3>,
                            <br>additionally multiplying previous effects by <h3 style='color: rgba(103, 255, 38, 1)'>x${format(3,2)}</h3> 
                            and matter gain by <h3 style='color: rgba(103, 255, 38, 1)'>x${format(2,2)}</h3>`:player.level.holeTier==1?` 
                            and also reduces lose chance by <h3 style='color: rgba(103, 255, 38, 1)'>/${format(tmp.level.getOrbHoleT2Effect)}</h3>`:``)+`
                            <br>Current Orb Hole Tier - <h3 style='${player.level.holeTier==2?'color: rgba(0, 255, 247, 1)':player.level.holeTier==1?'color: rgba(255, 242, 0, 1)':'color: rgba(255, 0, 204, 1)'}'>
                            [${format(player.level.holeTier+1,0)}]</h3>. To reach next Orb Hole Tier, reach orb hole size of <h3 style='color: rgba(255, 68, 0, 1)'>${format(tmp.level.getTierHoleReq)} mass of sun</h3><br>Your Orb Hole's Gravitational Pull is 
                            <h3 style='color: rgba(168, 168, 168, 1)'>${format(tmp.level.getOrbHoleGrav)}</h3>, which pulls <h3 style='color: rgba(255, 251, 177, 1)'>${format(tmp.level.matterGain)}</h3> matter per second.<br>
                            You have <h3 style='color: rgba(168, 168, 168, 1)'>${format(player.level.matter)}</h3> matter, that can be spent only on the last buyable.
                            <div style='width:${50+(tmp.level.getOrbHoleSize>=30?tmp.level.getOrbHoleSize*15:tmp.level.getOrbHoleSize*25)}px; height: ${50+(tmp.level.getOrbHoleSize>=30?tmp.level.getOrbHoleSize*15:tmp.level.getOrbHoleSize*25)}px; border-radius:66.66%; border: 2px solid white; background-color: black'></div>`
                            if (player.level.levelId==2) return table}],
                    "upgrades",
                    "challenges",
                    "blank",
                    ]
                ]
         ]
		},
            "Completion Rewards": {
                content:[
                ["column", [
                ["display-text",function() {
                    table = `<h3>Rewards</h3><hr><br>`
                    if (player.level.maxLevelId==0) table+=`You didn't complete single level!`
                        else {
                                table+=`${getCompletionRewards(player.level.maxLevelId)}`
                            }
                    return table
                        }],
                    "blank",
                    ]
                ]
         ]
		},
    },
    layerShown(){return true}
})
