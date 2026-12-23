---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（8961行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L115 **export** interface `ApplyResult`
- L120 **export** fn `applyAction`
- L124 fn `applyOne`
- L139 **export** class `IllegalAction`
- L141 interface `Response`
- L206 **export** fn `describeTrigger`
- L216 **export** interface `PendingEffectItem`
- L228 **export** fn `pendingEffectList`
- L254 fn `civAssignable`
- L271 fn `bindSubjectFilters`
- L303 fn `bindCondition`
- L310 fn `bindEvent`
- L340 **export** class `Ctx`
- L8956 **export** fn `cancelableSource`

## メソッド

- L353 `handle`
- L468 `manualMoveByRule`
- L508 `manual`
- L516 `nextPhase`
- L523 `enterPhase`
- L529 `runPhase`
- L675 `turnSwitch`
- L729 `chargeMana`
- L742 `playCard`
- L848 `picksOwnShields`
- L854 `playAlt`
- L874 `payAlt`
- L947 `battleBonus`
- L964 `attack`
- L995 `respond`
- L1018 `run`
- L1054 `insertFront`
- L1058 `flushTriggers`
- L1079 `faceDownUntapped`
- L1083 `offerHandTriggers`
- L1134 `pickManaToUntap`
- L1150 `gateCandidates`
- L1157 `gateReady`
- L1167 `fireZoneGates`
- L1183 `execZoneGate`
- L1226 `addTrigger`
- L1231 `execPickTrigger`
- L1257 `takeResponse`
- L1263 `effectTasks`
- L1268 `exec`
- L2592 `hasShieldTrigger`
- L2598 `execShieldTrigger`
- L2656 `spellTriggerGranted`
- L2663 `chosenCount`
- L2670 `conditionalTrigger`
- L2678 `execAttackSwap`
- L2759 `carryAttackCount`
- L2768 `stackFromBattle`
- L2799 `execCommandUnseal`
- L2856 `finalField`
- L2862 `sealsLocked`
- L2870 `sealCard`
- L2889 `afterSealRemoved`
- L2917 `crossGear`
- L2924 `godLinkHeads`
- L2941 `linkGod`
- L2951 `checkForcedAttack`
- L2956 `execLeave`
- L3370 `payCandidates`
- L3419 `execEffect`
- L6898 `useFree`
- L6945 `playFree`
- L6982 `execMove`
- L7119 `popTop`
- L7142 `faceUpShields`
- L7148 `removeFromShield`
- L7166 `placeOnShield`
- L7189 `putUnder`
- L7215 `deckLookReplaced`
- L7222 `underPlaced`
- L7228 `fireHyperspatialTriggers`
- L7243 `setTapped`
- L7252 `moveTo`
- L7262 `putEvolutionFree`
- L7309 `evolveTask`
- L7313 `putIntoBattle`
- L7335 `lookAtTop`
- L7491 `awakenLink`
- L7526 `equipEvolveLink`
- L7561 `unlink`
- L7583 `removeOwnSeals`
- L7618 `soulRaid`
- L7651 `withTargets`
- L7825 `abilityTasks`
- L7841 `fireElementEntered`
- L7851 `doublesLeave`
- L7857 `triggerFrom`
- L7915 `addSimultaneousSubject`
- L7927 `untapCreature`
- L7943 `graveWatchers`
- L7947 `awake`
- L7952 `triggerOthers`
- L7960 `whoMatches`
- L7965 `emit`
- L8325 `random`
- L8331 `shuffle`
- L8346 `topOfDeck`
- L8351 `draw`
- L8412 `deckToGrave`
- L8422 `shieldStays`
- L8426 `moveCard`
- L8686 `deckLockedBy`
- L8691 `checkStateBased`
- L8747 `gameOver`
- L8767 `sendUnderToDeckBottom`
- L8782 `avertLossFromHand`
- L8799 `avertLossDestroySelf`
- L8836 `avertLossDestroyOwn`
- L8882 `avertLossUnder`
- L8898 `avertLoss`
- L8942 `name`
- L8950 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:357 · CROSS:359 · HYPERIZE:372 · CANCEL_EFFECT:381 · CONCEDE:391 · MANUAL_MOVE:394 · MANUAL_TAP:405 · MANUAL_DRAW:410 · MANUAL_SHUFFLE:415 · MANUAL_POWER:420 · MANUAL_LOG:425 · NEXT_PHASE:435 · END_TURN:438 · CHARGE_MANA:441 · PLAY_CARD:443 · ATTACK:446 · TAP_ABILITY:448

### runPhase
start:536 · draw:620 · end:630

### exec
phase:1271 · elseMana:1275 · costPick:1285 · turnSwitch:1307 · effect:1311 · denyTriggers:1332 · confirmOptional:1352 · castSpell:1372 · spellToGrave:1467 · enterBattle:1633 · leave:1981 · commandUnseal:1984 · attackSwap:1987 · attackSwapOrder:1990 · pickTrigger:2003 · stepTrigger:2006 · abilityEnd:2031 · kirifudash:2034 · attackEnd:2050 · linkRelease:2087 · hyperize:2105 · blockStep:2126 · attackResolve:2154 · battle:2180 · battleWon:2304 · beforeBreak:2308 · breakShields:2316 · shieldTrigger:2569 · orderShieldTriggers:2572

### execLeave
stay:3072 · flipSource:3074 · tapSelf:3080 · millCheck:3083 · shedUnder:3095 · underToDeckBottom:3110 · gearBack:3120 · awakenSelf:3130 · unflip:3133 · shedTop:3142 · seal:3156 · escape:3165 · selfToMana:3175 · destroySelf:3178 · shieldToGrave:3181 · forbiddenCores:3196 · detachGear:3206 · faceUpShieldDown:3211 · faceUpShieldToGrave:3222 · avertCost:3240 · payCards:3273 · destroyOther:3310

### execEffect
draw:3426 · addManaFromDeck:3459 · addShieldFromDeck:3461 · choose:3469 · nextSummonDiscount:3474 · sealSelf:3478 · drawPerManaCivThenBottom:3481 · drawExtra:3489 · peekTopPlay:3492 · manaThenReveal:3504 · gStrikeUsed:3521 · kingCombine:3524 · gachinkoPlay:3536 · twinSpellsThenEnter:3557 · swapElementMana:3579 · markUsed:3606 · deckTopTo:3611 · revealUntilSameCost:3670 · discardRandom:3692 · destroyDuplicates:3727 · seal:3745 · repeatSummonTriggers:3749 · parityLock:3756 · stackTwo:3766 · linkGods:3788 · lockSpellCost:3812 · gachinkoRepeat:3822 · revealDistinctTypes:3846 · markUsed:3867 · lockSpellCiv:3870 · untapFormerUnder:3881 · underRandomToGrave:3885 · discardUnder:3899 · optional:3960 · opponentMay:3970 · sBack:3974 · ifChosen:3985 · repeat:3990 · chooseDest:4015 · revealTopAll:4035 · revealUntil:4062 · revealPairByDiscard:4108 · returnThisSpell:4118 · soulRelease:4121 · winIfLastUnder:4139 · extraTurnPerTop:4147 · moveUnderMany:4154 · revealTopLure:4190 · markCreature:4218 · swapShieldDeckTop:4222 · splitPiles:4249 · raceTopThree:4273 · tuckUnder:4303 · flipAll:4320 · flipChosenPsychic:4330 · lockCostOfChosen:4345 · hyperPerChosenCost:4356 · equipChosenWeapon:4361 · attachGear:4386 · buzzRenda:4416 · upToTimes:4456 · magibomber:4466 · attachSelfToAttacker:4500 · lookAttachAura:4505 · grPerOtherAura:4541 · moveAura:4550 · grPerExcess:4556 · recastSelf:4561 · kirikoSpells:4567 · jojoMax:4607 · magiFight:4615 · auraFromGrave:4621 · blockedFoeDown:4627 · revealUntilDestroySmaller:4632 · tapManaQuake:4643 · revealFoePickBury:4667 · budgetPutFromManaGrave:4682 · revealAllRacePutOne:4706 · holdInHyperspatial:4731 · returnHeld:4736 · equipFromHyper:4744 · chooseRace:4770 · revealSpellsUnderSelf:4788 · castSpellUnderSelf:4800 · sabakiZ:4818 · tamaseedsBecomeCreatures:4824 · zeronLink:4827 · zeronBirth:4836 · zeroFoePower:4850 · civBury:4853 · buryOrdered:4878 · voidChoice:4893 · voidPut:4929 · crossSelf:4942 · mustAttackDestroy:4944 · underShield:4951 · crossToEvent:4962 · recross:4966 · yobinionFor:4981 · evolveOntoSelf:4992 · launcherE:5019 · lockAllBut:5044 · manual:5062 · extraTurn:5074 · skipRestOfTurn:5079 · ownerTopOrBottom:5088 · chooseName:5101 · useOnce:5121 · zoneGate:5126 · dSwitchFlip:5128 · winGame:5134 · breakShields:5138 · selfAction:5141 · turnStatic:5198 · playFree:5226 · cancelAttack:5243 · flipSelf:5250 · destroyTopCard:5273 · splitFate:5288 · castSelfTwin:5319 · castOwnTwin:5324 · atNextTurnStart:5343 · atTurnEnd:5344 · useAbilityOf:5357 · godLink:5395 · godUnlink:5410 · swapGraveMana:5428 · shieldForce:5437 · dynamo:5453 · shieldPlus:5463 · handPlay:5505 · revealTopUse:5541 · ninjaChange:5631 · payMana:5651 · nextUseDiscount:5662 · reorderGr:5665 · peekTopVivid:5678 · auraFromMana:5696 · gatherAuras:5710 · moveAuraToOtherGr:5711 · destroyHostAfterBlock:5731 · revealDistinctRaces:5740 · chooseUntap:5760 · countOlUse:5773 · grSummon:5781 · afterAttack:5792 · unlockHyper:5800 · drawWhenDestroyed:5805 · protectBelowChosen:5809 · ownerChoose:5816 · deckSpellDuel:5828 · stealSpells:5857 · skipNextUntap:5879 · shuffleElement:5882 · chooseNumber:5895 · lookAtHand:5905 · tapOrUntap:5910 · millFoeUntilCreature:5928 · civPick:5950 · echoFoeHand:5985 · popcorn:6015 · duelistLink:6040 · foeManaZero:6068 · breakAllButChosen:6071 · markLeaveIfAttacked:6077 · bottomAndRevive:6080 · colorlessExtraBreak:6097 · revealPick:6104 · handUnderCreature:6133 · formerUnderToHand:6147 · foeBuryFaceUp:6150 · loseGame:6169 · putSelfFromHand:6172 · fight:6175 · fightPair:6183 · gachinko:6220 · flipShieldFace:6246 · forceBlock:6252 · conditional:6256 · chooseOne:6261 · lookAtTop:6295 · pickAttackTarget:6298 · redirectAttack:6314 · putSelfOnto:6329 · becomeChosen:6342 · lockAttackUpToChosenCost:6351 · enterFromGrave:6358 · castManaTwins:6361 · mekuraidDone:6397 · powerMod:6403 · grantKeyword:6424 · move:6444 · ownerSacrifice:6446 · bounce:6451 · toHand:6452 · shieldToHand:6453 · graveyardToHand:6454 · toMana:6455 · toGraveyard:6456 · toShield:6457 · toDeckBottom:6458 · toDeckTop:6459 · putIntoBattle:6460 · destroy:6462 · ignoreStayThisTurn:6470 · tap:6473 · untap:6479 · turnFaceDown:6486 · putSelfIntoBattle:6491 · warpSummon:6498 · shuffleDeck:6510 · graveToDeckBottom:6517 · keepOneEachToDeck:6540 · graveyardToDeck:6591 · refreshHandShields:6621 · selfUnder:6652 · underOrShieldPile:6665 · revealTopUseOr:6713 · peekTopUse:6730 · revealTopCard:6765 · playRevealed:6822 · soulRaid:6845 · removeOwnSeals:6847 · equipEvolveLink:6849 · awakenLink:6852 · shieldGamble:6855 · playFromHandFree:6875

### execMove
abyss:7027 · battle:7036 · under:7055 · deckTop:7058 · deckBottom:7070 · shieldTop:7072

### emit
CARD_DRAWN:7971 · CREATURE_SUMMONED:7977 · CREATURE_DESTROYED:8069 · CARD_MOVED:8112 · CREATURE_LEFT:8150 · ATTACK_DECLARED:8162 · CREATURE_TAPPED:8187 · SHIELD_LEFT:8198 · UNDER_LEFT:8213 · CARD_TARGETED:8220 · BLOCKED:8227 · BATTLE_WON:8240 · TURN_STARTED:8255 · TURN_ENDED:8258 · BROKE_SHIELDS:8261 · SHIELD_BROKEN:8268 · SHIELD_ADDED:8273 · CARD_DISCARDED:8279 · CARD_PLAYED:8299 · SPELL_CAST:8308

