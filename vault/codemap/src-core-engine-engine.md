---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6473行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L135 **export** class `IllegalAction`
- L137 interface `Response`
- L195 **export** fn `describeTrigger`
- L205 **export** interface `PendingEffectItem`
- L217 **export** fn `pendingEffectList`
- L243 fn `civAssignable`
- L260 fn `bindSubjectFilters`
- L286 fn `bindCondition`
- L293 fn `bindEvent`
- L317 **export** class `Ctx`
- L6468 **export** fn `cancelableSource`

## メソッド

- L330 `handle`
- L445 `manualMoveByRule`
- L485 `manual`
- L493 `nextPhase`
- L500 `enterPhase`
- L506 `runPhase`
- L619 `turnSwitch`
- L661 `chargeMana`
- L674 `playCard`
- L772 `playAlt`
- L787 `payAlt`
- L854 `battleBonus`
- L868 `attack`
- L895 `respond`
- L918 `run`
- L954 `insertFront`
- L958 `flushTriggers`
- L979 `faceDownUntapped`
- L983 `offerHandTriggers`
- L1034 `pickManaToUntap`
- L1050 `gateCandidates`
- L1057 `gateReady`
- L1067 `fireZoneGates`
- L1083 `execZoneGate`
- L1126 `addTrigger`
- L1131 `execPickTrigger`
- L1157 `takeResponse`
- L1163 `effectTasks`
- L1168 `exec`
- L2162 `hasShieldTrigger`
- L2167 `execShieldTrigger`
- L2222 `spellTriggerGranted`
- L2229 `chosenCount`
- L2236 `conditionalTrigger`
- L2244 `execAttackSwap`
- L2325 `carryAttackCount`
- L2334 `stackFromBattle`
- L2365 `execCommandUnseal`
- L2422 `finalField`
- L2428 `sealsLocked`
- L2436 `sealCard`
- L2455 `afterSealRemoved`
- L2483 `crossGear`
- L2490 `godLinkHeads`
- L2506 `linkGod`
- L2516 `checkForcedAttack`
- L2521 `execLeave`
- L2892 `payCandidates`
- L2936 `execEffect`
- L4719 `useFree`
- L4766 `playFree`
- L4802 `execMove`
- L4937 `popTop`
- L4956 `faceUpShields`
- L4962 `removeFromShield`
- L4980 `placeOnShield`
- L5003 `putUnder`
- L5028 `underPlaced`
- L5034 `fireHyperspatialTriggers`
- L5049 `setTapped`
- L5057 `moveTo`
- L5067 `putEvolutionFree`
- L5114 `evolveTask`
- L5118 `putIntoBattle`
- L5140 `lookAtTop`
- L5286 `awakenLink`
- L5318 `unlink`
- L5340 `removeOwnSeals`
- L5375 `soulRaid`
- L5408 `withTargets`
- L5553 `abilityTasks`
- L5569 `fireElementEntered`
- L5580 `fireUntapped`
- L5587 `triggerFrom`
- L5642 `addSimultaneousSubject`
- L5653 `triggerOthers`
- L5661 `whoMatches`
- L5666 `emit`
- L5978 `random`
- L5984 `shuffle`
- L5999 `topOfDeck`
- L6004 `draw`
- L6037 `deckToGrave`
- L6047 `moveCard`
- L6243 `deckLockedBy`
- L6248 `checkStateBased`
- L6293 `gameOver`
- L6313 `sendUnderToDeckBottom`
- L6328 `avertLossFromHand`
- L6345 `avertLossDestroySelf`
- L6376 `avertLossDestroyOwn`
- L6401 `avertLossUnder`
- L6417 `avertLoss`
- L6454 `name`
- L6462 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:571 · end:581

### exec
phase:1171 · turnSwitch:1175 · effect:1179 · denyTriggers:1198 · confirmOptional:1218 · castSpell:1235 · spellToGrave:1274 · enterBattle:1396 · leave:1711 · commandUnseal:1714 · attackSwap:1717 · attackSwapOrder:1720 · pickTrigger:1733 · stepTrigger:1736 · abilityEnd:1761 · kirifudash:1764 · attackEnd:1779 · linkRelease:1804 · hyperize:1822 · blockStep:1843 · attackResolve:1865 · battle:1890 · battleWon:1977 · beforeBreak:1981 · breakShields:1989 · shieldTrigger:2139 · orderShieldTriggers:2142

### execLeave
stay:2624 · millCheck:2626 · shedUnder:2638 · underToDeckBottom:2653 · unflip:2663 · shedTop:2672 · seal:2684 · escape:2693 · selfToMana:2703 · destroySelf:2706 · shieldToGrave:2709 · forbiddenCores:2724 · detachGear:2734 · faceUpShieldDown:2739 · faceUpShieldToGrave:2750 · avertCost:2768 · payCards:2801 · destroyOther:2837

### execEffect
draw:2943 · addManaFromDeck:2971 · addShieldFromDeck:2973 · choose:2981 · nextSummonDiscount:2986 · markUsed:2990 · deckTopTo:2995 · revealUntilSameCost:3049 · discardRandom:3070 · destroyDuplicates:3100 · seal:3118 · discardUnder:3122 · optional:3183 · opponentMay:3193 · sBack:3197 · ifChosen:3208 · repeat:3213 · chooseDest:3238 · revealTopAll:3257 · revealUntil:3284 · attachGear:3322 · buzzRenda:3352 · upToTimes:3381 · magibomber:3391 · crossToEvent:3421 · recross:3425 · yobinionFor:3440 · evolveOntoSelf:3451 · launcherE:3464 · lockAllBut:3489 · manual:3507 · extraTurn:3519 · skipRestOfTurn:3523 · ownerTopOrBottom:3532 · chooseName:3545 · useOnce:3565 · zoneGate:3570 · dSwitchFlip:3572 · winGame:3578 · breakShields:3582 · selfAction:3585 · turnStatic:3644 · playFree:3666 · cancelAttack:3683 · flipSelf:3690 · destroyTopCard:3711 · splitFate:3726 · castSelfTwin:3757 · castOwnTwin:3762 · atTurnEnd:3781 · useAbilityOf:3794 · godLink:3832 · godUnlink:3847 · swapGraveMana:3865 · shieldForce:3874 · dynamo:3890 · shieldPlus:3900 · handPlay:3942 · revealTopUse:3978 · ninjaChange:4067 · payMana:4087 · grSummon:4097 · afterAttack:4108 · unlockHyper:4116 · drawWhenDestroyed:4121 · protectBelowChosen:4125 · ownerChoose:4132 · chooseNumber:4144 · lookAtHand:4154 · tapOrUntap:4159 · fight:4177 · fightPair:4185 · gachinko:4222 · flipShieldFace:4244 · forceBlock:4250 · conditional:4254 · chooseOne:4259 · lookAtTop:4282 · mekuraidDone:4284 · powerMod:4290 · grantKeyword:4310 · move:4330 · ownerSacrifice:4332 · bounce:4337 · toHand:4338 · shieldToHand:4339 · graveyardToHand:4340 · toMana:4341 · toGraveyard:4342 · toShield:4343 · toDeckBottom:4344 · toDeckTop:4345 · putIntoBattle:4346 · destroy:4348 · tap:4356 · untap:4358 · putSelfIntoBattle:4367 · warpSummon:4374 · shuffleDeck:4386 · graveToDeckBottom:4393 · keepOneEachToDeck:4416 · graveyardToDeck:4461 · refreshHandShields:4491 · underOrShieldPile:4522 · peekTopUse:4570 · revealTopCard:4605 · playRevealed:4650 · soulRaid:4673 · removeOwnSeals:4675 · awakenLink:4677 · shieldGamble:4680 · playFromHandFree:4700

### execMove
abyss:4847 · battle:4856 · under:4873 · deckTop:4876 · deckBottom:4888 · shieldTop:4890

### emit
CARD_DRAWN:5672 · CREATURE_SUMMONED:5677 · CREATURE_DESTROYED:5768 · CARD_MOVED:5801 · CREATURE_LEFT:5834 · ATTACK_DECLARED:5846 · CREATURE_TAPPED:5860 · SHIELD_LEFT:5867 · UNDER_LEFT:5882 · CARD_TARGETED:5889 · BLOCKED:5892 · BATTLE_WON:5903 · TURN_STARTED:5916 · TURN_ENDED:5919 · BROKE_SHIELDS:5922 · SHIELD_BROKEN:5927 · SHIELD_ADDED:5932 · CARD_DISCARDED:5936 · CARD_PLAYED:5955 · SPELL_CAST:5962

