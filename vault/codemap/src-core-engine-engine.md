---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10957行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L122 **export** interface `ApplyResult`
- L127 **export** fn `applyAction`
- L131 fn `applyOne`
- L146 **export** class `IllegalAction`
- L148 interface `Response`
- L221 **export** fn `describeTrigger`
- L231 **export** interface `PendingEffectItem`
- L243 **export** fn `pendingEffectList`
- L269 fn `civAssignable`
- L286 fn `bindSubjectFilters`
- L323 fn `bindCondition`
- L330 fn `bindEvent`
- L366 fn `bindChosen`
- L375 **export** class `Ctx`
- L10952 **export** fn `cancelableSource`

## メソッド

- L388 `handle`
- L516 `manualMoveByRule`
- L556 `manual`
- L564 `nextPhase`
- L571 `enterPhase`
- L577 `runPhase`
- L726 `turnSwitch`
- L786 `chargeMana`
- L799 `auraAttached`
- L809 `playCard`
- L924 `picksOwnShields`
- L930 `playAlt`
- L950 `payAlt`
- L1040 `battleBonus`
- L1059 `attack`
- L1097 `respond`
- L1120 `run`
- L1156 `insertFront`
- L1160 `flushTriggers`
- L1181 `faceDownUntapped`
- L1185 `offerHandTriggers`
- L1242 `pickManaToUntap`
- L1258 `gateCandidates`
- L1265 `gateReady`
- L1275 `fireZoneGates`
- L1291 `execZoneGate`
- L1334 `addTrigger`
- L1339 `execPickTrigger`
- L1365 `takeResponse`
- L1372 `holdDiscard`
- L1385 `noteUse`
- L1390 `effectTasks`
- L1395 `exec`
- L3163 `hasShieldTrigger`
- L3169 `execShieldTrigger`
- L3229 `spellTriggerGranted`
- L3236 `chosenCount`
- L3243 `conditionalTrigger`
- L3252 `execAttackSwap`
- L3336 `carryAttackCount`
- L3345 `stackFromBattle`
- L3376 `execCommandUnseal`
- L3433 `finalField`
- L3439 `sealsLocked`
- L3448 `sealCard`
- L3467 `afterSealRemoved`
- L3495 `crossGear`
- L3502 `godLinkHeads`
- L3521 `linkGod`
- L3532 `checkForcedAttack`
- L3538 `gearFromUnder`
- L3555 `godHead`
- L3559 `execLeave`
- L4085 `payCandidates`
- L4147 `discardingPlayer`
- L4153 `execEffect`
- L8619 `useFree`
- L8666 `playFree`
- L8702 `becomeTopCreature`
- L8721 `execMove`
- L8863 `popTop`
- L8886 `faceUpShields`
- L8892 `removeFromShield`
- L8910 `placeOnShield`
- L8933 `putUnder`
- L8961 `deckLookReplaced`
- L8968 `underPlaced`
- L8974 `fireHyperspatialTriggers`
- L8989 `setTapped`
- L8998 `moveTo`
- L9008 `putEvolutionFree`
- L9055 `evolveTask`
- L9059 `putIntoBattle`
- L9081 `lookAtTop`
- L9250 `awakenLink`
- L9294 `equipEvolveLink`
- L9330 `splitGodLink`
- L9342 `unlink`
- L9364 `removeOwnSeals`
- L9399 `soulRaid`
- L9432 `stacked`
- L9440 `withTargets`
- L9638 `abilityTasks`
- L9654 `fireElementEntered`
- L9664 `doublesLeave`
- L9671 `turnTriggers`
- L9681 `superTriggerLocked`
- L9685 `triggerFrom`
- L9756 `addSimultaneousSubject`
- L9768 `untapCreature`
- L9784 `graveWatchers`
- L9788 `awake`
- L9793 `triggerOthers`
- L9801 `whoMatches`
- L9806 `emit`
- L10196 `random`
- L10202 `shuffle`
- L10217 `shuffled`
- L10227 `topOfDeck`
- L10232 `draw`
- L10294 `deckToGrave`
- L10304 `shieldStays`
- L10308 `gachinkoWonBy`
- L10315 `tapPay`
- L10323 `moveCard`
- L10647 `deckLockedBy`
- L10652 `checkStateBased`
- L10717 `gameOver`
- L10743 `sendUnderToDeckBottom`
- L10758 `avertLossFromHand`
- L10781 `avertLossDestroySelf`
- L10836 `avertLossDestroyOwn`
- L10882 `avertLossUnder`
- L10898 `avertLoss`
- L10938 `name`
- L10946 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:392 · CROSS:394 · HYPERIZE:407 · CANCEL_EFFECT:416 · CONCEDE:426 · MANUAL_MOVE:429 · MANUAL_TAP:440 · MANUAL_DRAW:445 · MANUAL_SHUFFLE:450 · MANUAL_POWER:455 · MANUAL_LOG:460 · NEXT_PHASE:470 · END_TURN:473 · CHARGE_MANA:476 · PLAY_CARD:478 · ATTACK:481 · TAP_ABILITY:483

### runPhase
start:584 · draw:671 · end:681

### exec
phase:1398 · elseMana:1402 · costPick:1412 · turnSwitch:1434 · effect:1438 · denyTriggers:1475 · confirmOptional:1495 · castSpell:1515 · spellToGrave:1633 · enterBattle:1839 · leave:2234 · commandUnseal:2242 · attackSwap:2245 · attackSwapOrder:2248 · pickTrigger:2261 · stepTrigger:2264 · abilityEnd:2289 · kirifudash:2292 · attackEnd:2308 · linkRelease:2351 · hyperize:2369 · blockStep:2390 · attackResolve:2421 · directAttack:2450 · battle:2456 · battleWon:2702 · beforeBreak:2706 · breakShields:2718 · shieldTrigger:3140 · orderShieldTriggers:3143

### execLeave
stay:3703 · foeTopParity:3706 · discardSelf:3724 · effects:3727 · flipSource:3730 · foeBreaksShield:3736 · releaseCellToHyper:3740 · tapSource:3753 · tapSelf:3756 · underSource:3759 · millCheck:3762 · shedUnder:3774 · underToDeckBottom:3789 · gearBack:3799 · awakenSelf:3809 · unflip:3812 · shedTop:3826 · seal:3840 · escape:3849 · selfToMana:3859 · destroySelf:3862 · shieldToGrave:3865 · forbiddenCores:3880 · detachGear:3890 · faceUpShieldDown:3895 · faceUpShieldToGrave:3906 · avertCost:3924 · payCards:3957 · destroyOther:3997

### execEffect
draw:4163 · addManaFromDeck:4196 · addShieldFromDeck:4198 · choose:4206 · nextSummonDiscount:4211 · sealSelf:4222 · sealToDeckBottom:4225 · useTopIfNamed:4232 · eachChosen:4247 · openPack:4254 · swapShieldsDeck:4285 · castleToHand:4302 · enterOnCards:4317 · grSideways:4332 · grTopToMana:4339 · drawPerManaCivThenBottom:4346 · drawExtra:4354 · peekTopPlay:4357 · manaThenReveal:4369 · gStrikeUsed:4386 · kingCombine:4389 · gachinkoPlay:4405 · twinSpellsThenEnter:4427 · swapElementMana:4449 · markUsed:4476 · deckTopTo:4481 · revealUntilSameCost:4555 · discardRandom:4577 · discardSwap:4621 · faceDownShieldCards:4647 · topTwoAsShield:4657 · fightEach:4672 · offerTrigger:4683 · payTopCard:4686 · paidSummon:4718 · searchEvolveOntoSource:4773 · revealTopMulticolor:4793 · kingSpellDone:4800 · destroyDuplicates:4804 · seal:4822 · repeatSummonTriggers:4826 · parityLock:4833 · stackTwo:4843 · linkGods:4865 · lockSpellCost:4889 · gachinkoRepeat:4899 · revealDistinctTypes:4933 · markUsed:4954 · lockSpellCiv:4957 · graveAuraByDestroyedCost:4974 · grTopToBottom:4991 · untapFormerUnder:5003 · underRandomToGrave:5007 · discardUnder:5021 · optional:5087 · opponentMay:5097 · sBack:5101 · ifChosen:5112 · repeat:5117 · chooseDest:5157 · revealTopAll:5177 · revealUntil:5204 · revealPairByDiscard:5268 · returnThisSpell:5278 · soulRelease:5284 · winIfLastUnder:5302 · extraTurnPerTop:5310 · moveUnderMany:5317 · revealTopLure:5353 · markCreature:5381 · swapShieldDeckTop:5385 · splitPiles:5412 · raceTopThree:5436 · tuckUnder:5466 · flipAll:5483 · flipChosenPsychic:5494 · lockCostOfChosen:5509 · hyperPerChosenCost:5520 · equipChosenWeapon:5525 · attachGear:5550 · buzzRenda:5580 · upToTimes:5620 · magibomber:5630 · attachSelfToAttacker:5664 · lookAttachAura:5669 · grPerOtherAura:5705 · moveAura:5714 · grPerExcess:5721 · recastSelf:5726 · kirikoSpells:5739 · jojoMax:5779 · magiFight:5787 · auraFromGrave:5793 · blockedFoeDown:5799 · revealUntilDestroySmaller:5804 · tapManaQuake:5815 · revealFoePickBury:5839 · budgetPutFromManaGrave:5854 · revealAllRacePutOne:5878 · holdInHyperspatial:5903 · returnHeld:5908 · equipFromHyper:5916 · chooseRace:5942 · revealSpellsUnderSelf:5964 · castSpellUnderSelf:5976 · sabakiZ:5994 · tamaseedsBecomeCreatures:6000 · zeronLink:6003 · zeronBirth:6012 · zeroFoePower:6026 · civBury:6029 · buryOrdered:6054 · voidChoice:6069 · voidPut:6105 · crossSelf:6118 · mustAttackDestroy:6120 · underShield:6127 · crossToEvent:6145 · recross:6149 · yobinionFor:6164 · evolveOntoSelf:6175 · launcherE:6202 · returnBattlers:6233 · stripAllUnder:6239 · shuffleShields:6249 · returnUnderOfChosen:6261 · deckUnderChosen:6271 · thrillingThree:6284 · lockAllBut:6292 · manual:6310 · extraTurn:6322 · foeTopCost:6329 · addCivTurn:6338 · addRaceTurn:6342 · ifTopAll:6353 · flipAnyOwn:6360 · chosenOnTop:6371 · skipRestOfTurn:6376 · ownerTopOrBottom:6385 · chooseName:6398 · useOnce:6418 · zoneGate:6423 · dSwitchFlip:6425 · janken:6431 · evolvePerOwn:6470 · drawByIllustrator:6487 · putPerOwnCost:6501 · winGame:6510 · breakShields:6514 · selfAction:6517 · turnStatic:6581 · unlinkGod:6610 · playFree:6629 · cancelAttack:6648 · flipSelf:6658 · destroyTopCard:6682 · skipBattle:6700 · swapHandMana:6703 · redrawHand:6715 · splitFate:6725 · castSelfTwin:6756 · castOwnTwin:6761 · atNextTurnStart:6780 · atTurnEnd:6781 · useAbilityOf:6785 · godLink:6830 · godUnlink:6845 · swapGraveMana:6856 · shieldForce:6865 · dynamo:6881 · shieldPlus:6892 · handPlay:6934 · revealTopUse:6970 · ninjaChange:7060 · payMana:7080 · nextUseDiscount:7092 · reorderGr:7095 · peekTopVivid:7108 · auraFromMana:7126 · gatherAuras:7140 · moveAuraToOtherGr:7141 · destroyHostAfterBlock:7161 · revealDistinctRaces:7170 · chooseUntap:7190 · countOlUse:7203 · grSummon:7211 · afterAttack:7222 · unlockHyper:7230 · drawWhenDestroyed:7235 · protectBelowChosen:7239 · ownerChoose:7246 · deckSpellDuel:7258 · stealSpells:7287 · noUntapWhileSource:7309 · pickEachCivFromGrave:7314 · revealMatching:7334 · doubleNextEnterTrigger:7359 · borrowAbilities:7362 · bottomThenEvolveSelf:7370 · skipNextUntap:7380 · shuffleElement:7387 · chooseNumber:7400 · numberFromChosen:7410 · lookAtHand:7415 · tapOrUntap:7420 · millFoeUntilCreature:7438 · civPick:7460 · echoFoeHand:7495 · popcorn:7525 · duelistLink:7550 · foeManaZero:7578 · breakAllButChosen:7581 · markLeaveIfAttacked:7587 · openToAttack:7590 · lockPair:7593 · bottomAndRevive:7600 · revealPerHit:7617 · holdTappedBySource:7624 · unblockedDynamoBreak:7627 · revealSpellToCast:7631 · foePicksMyHand:7648 · deckSameNameForChosen:7660 · colorlessExtraBreak:7665 · revealPick:7672 · handUnderCreature:7702 · formerAurasToHand:7716 · grPickSummon:7719 · formerUnderToHand:7738 · foeBuryFaceUp:7742 · putDragheartCreature:7761 · announce:7777 · loseGame:7780 · putSelfFromHand:7783 · fight:7786 · fightPair:7795 · gachinko:7832 · flipShieldFace:7861 · destroyAttackTarget:7867 · uncrossAll:7872 · millDestroyCheaper:7876 · crossFormerGears:7885 · askDiscardShield:7892 · swapBlocker:7901 · gearAndHost:7909 · forceBlock:7919 · conditional:7928 · chooseOne:7933 · lookAtTop:7967 · pickAttackTarget:7970 · redirectAttack:7986 · putSelfOnto:8001 · becomeChosen:8014 · lockAttackUpToChosenCost:8023 · enterFromGrave:8030 · castManaTwins:8033 · mekuraidDone:8069 · powerMod:8075 · grantKeyword:8098 · move:8124 · foeTappedToPile:8130 · millUntil:8136 · ownerSacrifice:8146 · bounce:8151 · toHand:8152 · shieldToHand:8153 · graveyardToHand:8154 · toMana:8155 · toGraveyard:8156 · toShield:8157 · toDeckBottom:8158 · toDeckTop:8159 · putIntoBattle:8160 · destroy:8162 · ignoreStayThisTurn:8173 · tap:8176 · untap:8183 · turnFaceDown:8190 · putSelfIntoBattle:8195 · warpSummon:8202 · shuffleDeck:8214 · graveToDeckBottom:8221 · keepOneEachToDeck:8244 · graveyardToDeck:8295 · refreshHandShields:8326 · selfUnder:8357 · underOrShieldPile:8370 · revealTopUseOr:8418 · peekTopUse:8435 · powerPerTop:8470 · revealTopCard:8477 · playRevealed:8539 · soulRaid:8563 · removeOwnSeals:8565 · equipEvolveLink:8567 · awakenLink:8570 · shieldGamble:8573 · playFromHandFree:8593

### execMove
abyss:8766 · battle:8775 · under:8795 · deckTop:8798 · deckBottom:8810 · shieldTop:8812

### emit
CARD_DRAWN:9812 · CREATURE_SUMMONED:9818 · CREATURE_DESTROYED:9912 · CARD_MOVED:9963 · CREATURE_LEFT:10003 · ATTACK_DECLARED:10015 · CREATURE_TAPPED:10046 · SHIELD_LEFT:10061 · UNDER_LEFT:10076 · CARD_TARGETED:10083 · BLOCKED:10090 · BATTLE_WON:10099 · TURN_STARTED:10116 · TURN_ENDED:10119 · BROKE_SHIELDS:10122 · SHIELD_BROKEN:10130 · SHIELD_ADDED:10135 · CARD_DISCARDED:10142 · CARD_PLAYED:10169 · SPELL_CAST:10179

