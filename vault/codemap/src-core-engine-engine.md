---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6367行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L135 **export** class `IllegalAction`
- L137 interface `Response`
- L194 **export** fn `describeTrigger`
- L204 **export** interface `PendingEffectItem`
- L216 **export** fn `pendingEffectList`
- L242 fn `civAssignable`
- L259 fn `bindSubjectFilters`
- L285 fn `bindCondition`
- L292 fn `bindEvent`
- L315 **export** class `Ctx`
- L6362 **export** fn `cancelableSource`

## メソッド

- L328 `handle`
- L443 `manualMoveByRule`
- L483 `manual`
- L491 `nextPhase`
- L498 `enterPhase`
- L504 `runPhase`
- L616 `turnSwitch`
- L657 `chargeMana`
- L670 `playCard`
- L768 `playAlt`
- L783 `payAlt`
- L850 `battleBonus`
- L864 `attack`
- L891 `respond`
- L914 `run`
- L950 `insertFront`
- L954 `flushTriggers`
- L975 `faceDownUntapped`
- L979 `offerHandTriggers`
- L1030 `pickManaToUntap`
- L1046 `gateCandidates`
- L1053 `gateReady`
- L1063 `fireZoneGates`
- L1079 `execZoneGate`
- L1122 `addTrigger`
- L1127 `execPickTrigger`
- L1153 `takeResponse`
- L1159 `effectTasks`
- L1164 `exec`
- L2148 `hasShieldTrigger`
- L2153 `execShieldTrigger`
- L2208 `spellTriggerGranted`
- L2215 `chosenCount`
- L2222 `conditionalTrigger`
- L2230 `execAttackSwap`
- L2311 `carryAttackCount`
- L2320 `stackFromBattle`
- L2351 `execCommandUnseal`
- L2408 `finalField`
- L2414 `sealsLocked`
- L2422 `sealCard`
- L2441 `afterSealRemoved`
- L2468 `crossGear`
- L2475 `godLinkHeads`
- L2491 `linkGod`
- L2501 `checkForcedAttack`
- L2506 `execLeave`
- L2874 `payCandidates`
- L2918 `execEffect`
- L4666 `useFree`
- L4713 `playFree`
- L4749 `execMove`
- L4882 `popTop`
- L4901 `faceUpShields`
- L4907 `removeFromShield`
- L4925 `placeOnShield`
- L4949 `putUnder`
- L4967 `underPlaced`
- L4973 `fireHyperspatialTriggers`
- L4988 `setTapped`
- L4996 `moveTo`
- L5006 `putEvolutionFree`
- L5053 `evolveTask`
- L5057 `putIntoBattle`
- L5079 `lookAtTop`
- L5225 `awakenLink`
- L5257 `unlink`
- L5279 `removeOwnSeals`
- L5314 `soulRaid`
- L5347 `withTargets`
- L5485 `abilityTasks`
- L5500 `fireElementEntered`
- L5510 `triggerFrom`
- L5565 `addSimultaneousSubject`
- L5576 `triggerOthers`
- L5584 `whoMatches`
- L5589 `emit`
- L5891 `random`
- L5897 `shuffle`
- L5912 `topOfDeck`
- L5917 `draw`
- L5950 `deckToGrave`
- L5957 `moveCard`
- L6137 `deckLockedBy`
- L6142 `checkStateBased`
- L6187 `gameOver`
- L6207 `sendUnderToDeckBottom`
- L6222 `avertLossFromHand`
- L6239 `avertLossDestroySelf`
- L6270 `avertLossDestroyOwn`
- L6295 `avertLossUnder`
- L6311 `avertLoss`
- L6348 `name`
- L6356 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:332 · CROSS:334 · HYPERIZE:347 · CANCEL_EFFECT:356 · CONCEDE:366 · MANUAL_MOVE:369 · MANUAL_TAP:380 · MANUAL_DRAW:385 · MANUAL_SHUFFLE:390 · MANUAL_POWER:395 · MANUAL_LOG:400 · NEXT_PHASE:410 · END_TURN:413 · CHARGE_MANA:416 · PLAY_CARD:418 · ATTACK:421 · TAP_ABILITY:423

### runPhase
start:511 · draw:568 · end:578

### exec
phase:1167 · turnSwitch:1171 · effect:1175 · denyTriggers:1194 · confirmOptional:1214 · castSpell:1231 · spellToGrave:1270 · enterBattle:1392 · leave:1697 · commandUnseal:1700 · attackSwap:1703 · attackSwapOrder:1706 · pickTrigger:1719 · stepTrigger:1722 · abilityEnd:1747 · kirifudash:1750 · attackEnd:1765 · linkRelease:1790 · hyperize:1808 · blockStep:1829 · attackResolve:1851 · battle:1876 · battleWon:1963 · beforeBreak:1967 · breakShields:1975 · shieldTrigger:2125 · orderShieldTriggers:2128

### execLeave
stay:2609 · millCheck:2611 · shedUnder:2623 · underToDeckBottom:2638 · unflip:2648 · shedTop:2657 · seal:2669 · escape:2678 · destroySelf:2688 · shieldToGrave:2691 · forbiddenCores:2706 · detachGear:2716 · faceUpShieldDown:2721 · faceUpShieldToGrave:2732 · avertCost:2750 · payCards:2783 · destroyOther:2819

### execEffect
draw:2925 · addManaFromDeck:2953 · addShieldFromDeck:2955 · choose:2963 · nextSummonDiscount:2968 · markUsed:2972 · deckTopTo:2977 · revealUntilSameCost:3031 · discardRandom:3052 · destroyDuplicates:3082 · seal:3100 · discardUnder:3104 · optional:3165 · opponentMay:3175 · sBack:3179 · ifChosen:3190 · repeat:3195 · chooseDest:3220 · revealTopAll:3239 · revealUntil:3266 · attachGear:3304 · buzzRenda:3334 · upToTimes:3363 · magibomber:3373 · crossToEvent:3403 · recross:3407 · yobinionFor:3422 · evolveOntoSelf:3433 · launcherE:3446 · lockAllBut:3471 · manual:3489 · extraTurn:3501 · skipRestOfTurn:3505 · ownerTopOrBottom:3514 · chooseName:3527 · useOnce:3547 · zoneGate:3552 · dSwitchFlip:3554 · winGame:3560 · breakShields:3564 · selfAction:3567 · turnStatic:3624 · playFree:3646 · cancelAttack:3663 · flipSelf:3670 · destroyTopCard:3691 · splitFate:3706 · castSelfTwin:3737 · castOwnTwin:3742 · atTurnEnd:3761 · useAbilityOf:3774 · godLink:3812 · godUnlink:3827 · swapGraveMana:3845 · shieldForce:3854 · dynamo:3870 · shieldPlus:3880 · handPlay:3922 · revealTopUse:3958 · ninjaChange:4047 · payMana:4067 · grSummon:4077 · afterAttack:4088 · chooseNumber:4096 · lookAtHand:4106 · tapOrUntap:4111 · fight:4129 · fightPair:4137 · gachinko:4174 · flipShieldFace:4196 · forceBlock:4202 · conditional:4206 · chooseOne:4211 · lookAtTop:4234 · mekuraidDone:4236 · powerMod:4242 · grantKeyword:4259 · move:4279 · ownerSacrifice:4281 · bounce:4286 · toHand:4287 · shieldToHand:4288 · graveyardToHand:4289 · toMana:4290 · toGraveyard:4291 · toShield:4292 · toDeckBottom:4293 · toDeckTop:4294 · putIntoBattle:4295 · destroy:4297 · tap:4305 · untap:4307 · putSelfIntoBattle:4314 · warpSummon:4321 · shuffleDeck:4333 · graveToDeckBottom:4340 · keepOneEachToDeck:4363 · graveyardToDeck:4408 · refreshHandShields:4438 · underOrShieldPile:4469 · peekTopUse:4517 · revealTopCard:4552 · playRevealed:4597 · soulRaid:4620 · removeOwnSeals:4622 · awakenLink:4624 · shieldGamble:4627 · playFromHandFree:4647

### execMove
abyss:4794 · battle:4803 · under:4820 · deckTop:4823 · deckBottom:4835 · shieldTop:4837

### emit
CARD_DRAWN:5595 · CREATURE_SUMMONED:5600 · CREATURE_DESTROYED:5691 · CARD_MOVED:5716 · CREATURE_LEFT:5748 · ATTACK_DECLARED:5760 · CREATURE_TAPPED:5774 · SHIELD_LEFT:5781 · UNDER_LEFT:5796 · CARD_TARGETED:5803 · BLOCKED:5806 · BATTLE_WON:5816 · TURN_STARTED:5829 · TURN_ENDED:5832 · BROKE_SHIELDS:5835 · SHIELD_BROKEN:5840 · SHIELD_ADDED:5845 · CARD_DISCARDED:5849 · CARD_PLAYED:5868 · SPELL_CAST:5875

