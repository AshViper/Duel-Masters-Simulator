---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10612行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L220 **export** fn `describeTrigger`
- L230 **export** interface `PendingEffectItem`
- L242 **export** fn `pendingEffectList`
- L268 fn `civAssignable`
- L285 fn `bindSubjectFilters`
- L319 fn `bindCondition`
- L326 fn `bindEvent`
- L362 fn `bindChosen`
- L371 **export** class `Ctx`
- L10607 **export** fn `cancelableSource`

## メソッド

- L384 `handle`
- L509 `manualMoveByRule`
- L549 `manual`
- L557 `nextPhase`
- L564 `enterPhase`
- L570 `runPhase`
- L719 `turnSwitch`
- L777 `chargeMana`
- L790 `auraAttached`
- L800 `playCard`
- L914 `picksOwnShields`
- L920 `playAlt`
- L940 `payAlt`
- L1030 `battleBonus`
- L1049 `attack`
- L1087 `respond`
- L1110 `run`
- L1146 `insertFront`
- L1150 `flushTriggers`
- L1171 `faceDownUntapped`
- L1175 `offerHandTriggers`
- L1232 `pickManaToUntap`
- L1248 `gateCandidates`
- L1255 `gateReady`
- L1265 `fireZoneGates`
- L1281 `execZoneGate`
- L1324 `addTrigger`
- L1329 `execPickTrigger`
- L1355 `takeResponse`
- L1362 `holdDiscard`
- L1375 `noteUse`
- L1380 `effectTasks`
- L1385 `exec`
- L3005 `hasShieldTrigger`
- L3011 `execShieldTrigger`
- L3071 `spellTriggerGranted`
- L3078 `chosenCount`
- L3085 `conditionalTrigger`
- L3094 `execAttackSwap`
- L3178 `carryAttackCount`
- L3187 `stackFromBattle`
- L3218 `execCommandUnseal`
- L3275 `finalField`
- L3281 `sealsLocked`
- L3290 `sealCard`
- L3309 `afterSealRemoved`
- L3337 `crossGear`
- L3344 `godLinkHeads`
- L3361 `linkGod`
- L3372 `checkForcedAttack`
- L3378 `gearFromUnder`
- L3395 `godHead`
- L3399 `execLeave`
- L3919 `payCandidates`
- L3979 `discardingPlayer`
- L3985 `execEffect`
- L8326 `useFree`
- L8373 `playFree`
- L8409 `becomeTopCreature`
- L8428 `execMove`
- L8570 `popTop`
- L8593 `faceUpShields`
- L8599 `removeFromShield`
- L8617 `placeOnShield`
- L8640 `putUnder`
- L8668 `deckLookReplaced`
- L8675 `underPlaced`
- L8681 `fireHyperspatialTriggers`
- L8696 `setTapped`
- L8705 `moveTo`
- L8715 `putEvolutionFree`
- L8762 `evolveTask`
- L8766 `putIntoBattle`
- L8788 `lookAtTop`
- L8956 `awakenLink`
- L9000 `equipEvolveLink`
- L9035 `unlink`
- L9057 `removeOwnSeals`
- L9092 `soulRaid`
- L9125 `stacked`
- L9133 `withTargets`
- L9325 `abilityTasks`
- L9341 `fireElementEntered`
- L9351 `doublesLeave`
- L9358 `turnTriggers`
- L9368 `superTriggerLocked`
- L9372 `triggerFrom`
- L9442 `addSimultaneousSubject`
- L9454 `untapCreature`
- L9470 `graveWatchers`
- L9474 `awake`
- L9479 `triggerOthers`
- L9487 `whoMatches`
- L9492 `emit`
- L9883 `random`
- L9889 `shuffle`
- L9904 `topOfDeck`
- L9909 `draw`
- L9971 `deckToGrave`
- L9981 `shieldStays`
- L9985 `moveCard`
- L10298 `deckLockedBy`
- L10303 `checkStateBased`
- L10368 `gameOver`
- L10394 `sendUnderToDeckBottom`
- L10409 `avertLossFromHand`
- L10432 `avertLossDestroySelf`
- L10487 `avertLossDestroyOwn`
- L10533 `avertLossUnder`
- L10549 `avertLoss`
- L10593 `name`
- L10601 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:388 · CROSS:390 · HYPERIZE:403 · CANCEL_EFFECT:412 · CONCEDE:422 · MANUAL_MOVE:425 · MANUAL_TAP:436 · MANUAL_DRAW:441 · MANUAL_SHUFFLE:446 · MANUAL_POWER:451 · MANUAL_LOG:456 · NEXT_PHASE:466 · END_TURN:469 · CHARGE_MANA:472 · PLAY_CARD:474 · ATTACK:477 · TAP_ABILITY:479

### runPhase
start:577 · draw:664 · end:674

### exec
phase:1388 · elseMana:1392 · costPick:1402 · turnSwitch:1424 · effect:1428 · denyTriggers:1465 · confirmOptional:1485 · castSpell:1505 · spellToGrave:1623 · enterBattle:1815 · leave:2191 · commandUnseal:2199 · attackSwap:2202 · attackSwapOrder:2205 · pickTrigger:2218 · stepTrigger:2221 · abilityEnd:2246 · kirifudash:2249 · attackEnd:2265 · linkRelease:2308 · hyperize:2326 · blockStep:2347 · attackResolve:2378 · directAttack:2407 · battle:2413 · battleWon:2621 · beforeBreak:2625 · breakShields:2633 · shieldTrigger:2982 · orderShieldTriggers:2985

### execLeave
stay:3543 · foeTopParity:3546 · discardSelf:3564 · effects:3567 · flipSource:3570 · foeBreaksShield:3576 · releaseCellToHyper:3580 · tapSource:3593 · tapSelf:3596 · underSource:3599 · millCheck:3602 · shedUnder:3614 · underToDeckBottom:3629 · gearBack:3639 · awakenSelf:3649 · unflip:3652 · shedTop:3666 · seal:3680 · escape:3689 · selfToMana:3699 · destroySelf:3702 · shieldToGrave:3705 · forbiddenCores:3720 · detachGear:3730 · faceUpShieldDown:3735 · faceUpShieldToGrave:3746 · avertCost:3764 · payCards:3797 · destroyOther:3836

### execEffect
draw:3995 · addManaFromDeck:4028 · addShieldFromDeck:4030 · choose:4038 · nextSummonDiscount:4043 · sealSelf:4054 · sealToDeckBottom:4057 · useTopIfNamed:4064 · eachChosen:4079 · openPack:4086 · swapShieldsDeck:4117 · castleToHand:4134 · enterOnCards:4149 · grSideways:4164 · grTopToMana:4171 · drawPerManaCivThenBottom:4178 · drawExtra:4186 · peekTopPlay:4189 · manaThenReveal:4201 · gStrikeUsed:4218 · kingCombine:4221 · gachinkoPlay:4233 · twinSpellsThenEnter:4255 · swapElementMana:4277 · markUsed:4304 · deckTopTo:4309 · revealUntilSameCost:4382 · discardRandom:4404 · discardSwap:4443 · faceDownShieldCards:4469 · topTwoAsShield:4479 · fightEach:4494 · payTopCard:4505 · paidSummon:4536 · searchEvolveOntoSource:4591 · revealTopMulticolor:4611 · kingSpellDone:4618 · destroyDuplicates:4622 · seal:4640 · repeatSummonTriggers:4644 · parityLock:4651 · stackTwo:4661 · linkGods:4683 · lockSpellCost:4707 · gachinkoRepeat:4717 · revealDistinctTypes:4749 · markUsed:4770 · lockSpellCiv:4773 · graveAuraByDestroyedCost:4790 · grTopToBottom:4807 · untapFormerUnder:4819 · underRandomToGrave:4823 · discardUnder:4837 · optional:4903 · opponentMay:4913 · sBack:4917 · ifChosen:4928 · repeat:4933 · chooseDest:4966 · revealTopAll:4986 · revealUntil:5013 · revealPairByDiscard:5076 · returnThisSpell:5086 · soulRelease:5089 · winIfLastUnder:5107 · extraTurnPerTop:5115 · moveUnderMany:5122 · revealTopLure:5158 · markCreature:5186 · swapShieldDeckTop:5190 · splitPiles:5217 · raceTopThree:5241 · tuckUnder:5271 · flipAll:5288 · flipChosenPsychic:5299 · lockCostOfChosen:5314 · hyperPerChosenCost:5325 · equipChosenWeapon:5330 · attachGear:5355 · buzzRenda:5385 · upToTimes:5425 · magibomber:5435 · attachSelfToAttacker:5469 · lookAttachAura:5474 · grPerOtherAura:5510 · moveAura:5519 · grPerExcess:5526 · recastSelf:5531 · kirikoSpells:5544 · jojoMax:5584 · magiFight:5592 · auraFromGrave:5598 · blockedFoeDown:5604 · revealUntilDestroySmaller:5609 · tapManaQuake:5620 · revealFoePickBury:5644 · budgetPutFromManaGrave:5659 · revealAllRacePutOne:5683 · holdInHyperspatial:5708 · returnHeld:5713 · equipFromHyper:5721 · chooseRace:5747 · revealSpellsUnderSelf:5765 · castSpellUnderSelf:5777 · sabakiZ:5795 · tamaseedsBecomeCreatures:5801 · zeronLink:5804 · zeronBirth:5813 · zeroFoePower:5827 · civBury:5830 · buryOrdered:5855 · voidChoice:5870 · voidPut:5906 · crossSelf:5919 · mustAttackDestroy:5921 · underShield:5928 · crossToEvent:5946 · recross:5950 · yobinionFor:5965 · evolveOntoSelf:5976 · launcherE:6003 · lockAllBut:6034 · manual:6052 · extraTurn:6064 · foeTopCost:6071 · addRaceTurn:6080 · ifTopAll:6091 · flipAnyOwn:6098 · chosenOnTop:6109 · skipRestOfTurn:6114 · ownerTopOrBottom:6123 · chooseName:6136 · useOnce:6156 · zoneGate:6161 · dSwitchFlip:6163 · janken:6169 · evolvePerOwn:6208 · drawByIllustrator:6225 · putPerOwnCost:6239 · winGame:6248 · breakShields:6252 · selfAction:6255 · turnStatic:6319 · playFree:6348 · cancelAttack:6365 · flipSelf:6375 · destroyTopCard:6399 · skipBattle:6417 · swapHandMana:6420 · redrawHand:6432 · splitFate:6442 · castSelfTwin:6473 · castOwnTwin:6478 · atNextTurnStart:6497 · atTurnEnd:6498 · useAbilityOf:6502 · godLink:6547 · godUnlink:6562 · swapGraveMana:6580 · shieldForce:6589 · dynamo:6605 · shieldPlus:6616 · handPlay:6658 · revealTopUse:6694 · ninjaChange:6784 · payMana:6804 · nextUseDiscount:6816 · reorderGr:6819 · peekTopVivid:6832 · auraFromMana:6850 · gatherAuras:6864 · moveAuraToOtherGr:6865 · destroyHostAfterBlock:6885 · revealDistinctRaces:6894 · chooseUntap:6914 · countOlUse:6927 · grSummon:6935 · afterAttack:6946 · unlockHyper:6954 · drawWhenDestroyed:6959 · protectBelowChosen:6963 · ownerChoose:6970 · deckSpellDuel:6982 · stealSpells:7011 · noUntapWhileSource:7033 · pickEachCivFromGrave:7038 · revealMatching:7058 · doubleNextEnterTrigger:7081 · borrowAbilities:7084 · bottomThenEvolveSelf:7092 · skipNextUntap:7102 · shuffleElement:7109 · chooseNumber:7122 · numberFromChosen:7132 · lookAtHand:7137 · tapOrUntap:7142 · millFoeUntilCreature:7160 · civPick:7182 · echoFoeHand:7217 · popcorn:7247 · duelistLink:7272 · foeManaZero:7300 · breakAllButChosen:7303 · markLeaveIfAttacked:7309 · openToAttack:7312 · lockPair:7315 · bottomAndRevive:7322 · revealPerHit:7339 · holdTappedBySource:7346 · unblockedDynamoBreak:7349 · revealSpellToCast:7353 · foePicksMyHand:7370 · deckSameNameForChosen:7382 · colorlessExtraBreak:7387 · revealPick:7394 · handUnderCreature:7424 · formerAurasToHand:7438 · grPickSummon:7441 · formerUnderToHand:7460 · foeBuryFaceUp:7464 · putDragheartCreature:7483 · announce:7499 · loseGame:7502 · putSelfFromHand:7505 · fight:7508 · fightPair:7517 · gachinko:7554 · flipShieldFace:7582 · destroyAttackTarget:7588 · uncrossAll:7593 · millDestroyCheaper:7597 · crossFormerGears:7606 · askDiscardShield:7613 · swapBlocker:7622 · gearAndHost:7630 · forceBlock:7640 · conditional:7649 · chooseOne:7654 · lookAtTop:7688 · pickAttackTarget:7691 · redirectAttack:7707 · putSelfOnto:7722 · becomeChosen:7735 · lockAttackUpToChosenCost:7744 · enterFromGrave:7751 · castManaTwins:7754 · mekuraidDone:7790 · powerMod:7796 · grantKeyword:7819 · move:7845 · foeTappedToPile:7851 · millUntil:7857 · ownerSacrifice:7867 · bounce:7872 · toHand:7873 · shieldToHand:7874 · graveyardToHand:7875 · toMana:7876 · toGraveyard:7877 · toShield:7878 · toDeckBottom:7879 · toDeckTop:7880 · putIntoBattle:7881 · destroy:7883 · ignoreStayThisTurn:7893 · tap:7896 · untap:7902 · turnFaceDown:7909 · putSelfIntoBattle:7914 · warpSummon:7921 · shuffleDeck:7933 · graveToDeckBottom:7940 · keepOneEachToDeck:7963 · graveyardToDeck:8014 · refreshHandShields:8045 · selfUnder:8076 · underOrShieldPile:8089 · revealTopUseOr:8137 · peekTopUse:8154 · revealTopCard:8189 · playRevealed:8246 · soulRaid:8270 · removeOwnSeals:8272 · equipEvolveLink:8274 · awakenLink:8277 · shieldGamble:8280 · playFromHandFree:8300

### execMove
abyss:8473 · battle:8482 · under:8502 · deckTop:8505 · deckBottom:8517 · shieldTop:8519

### emit
CARD_DRAWN:9498 · CREATURE_SUMMONED:9504 · CREATURE_DESTROYED:9598 · CARD_MOVED:9647 · CREATURE_LEFT:9686 · ATTACK_DECLARED:9698 · CREATURE_TAPPED:9729 · SHIELD_LEFT:9744 · UNDER_LEFT:9759 · CARD_TARGETED:9766 · BLOCKED:9773 · BATTLE_WON:9787 · TURN_STARTED:9803 · TURN_ENDED:9806 · BROKE_SHIELDS:9809 · SHIELD_BROKEN:9817 · SHIELD_ADDED:9822 · CARD_DISCARDED:9829 · CARD_PLAYED:9856 · SPELL_CAST:9866

