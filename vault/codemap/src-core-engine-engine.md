---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10914行）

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
- L320 fn `bindCondition`
- L327 fn `bindEvent`
- L363 fn `bindChosen`
- L372 **export** class `Ctx`
- L10909 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L783 `chargeMana`
- L796 `auraAttached`
- L806 `playCard`
- L921 `picksOwnShields`
- L927 `playAlt`
- L947 `payAlt`
- L1037 `battleBonus`
- L1056 `attack`
- L1094 `respond`
- L1117 `run`
- L1153 `insertFront`
- L1157 `flushTriggers`
- L1178 `faceDownUntapped`
- L1182 `offerHandTriggers`
- L1239 `pickManaToUntap`
- L1255 `gateCandidates`
- L1262 `gateReady`
- L1272 `fireZoneGates`
- L1288 `execZoneGate`
- L1331 `addTrigger`
- L1336 `execPickTrigger`
- L1362 `takeResponse`
- L1369 `holdDiscard`
- L1382 `noteUse`
- L1387 `effectTasks`
- L1392 `exec`
- L3153 `hasShieldTrigger`
- L3159 `execShieldTrigger`
- L3219 `spellTriggerGranted`
- L3226 `chosenCount`
- L3233 `conditionalTrigger`
- L3242 `execAttackSwap`
- L3326 `carryAttackCount`
- L3335 `stackFromBattle`
- L3366 `execCommandUnseal`
- L3423 `finalField`
- L3429 `sealsLocked`
- L3438 `sealCard`
- L3457 `afterSealRemoved`
- L3485 `crossGear`
- L3492 `godLinkHeads`
- L3511 `linkGod`
- L3522 `checkForcedAttack`
- L3528 `gearFromUnder`
- L3545 `godHead`
- L3549 `execLeave`
- L4074 `payCandidates`
- L4136 `discardingPlayer`
- L4142 `execEffect`
- L8599 `useFree`
- L8646 `playFree`
- L8682 `becomeTopCreature`
- L8701 `execMove`
- L8843 `popTop`
- L8866 `faceUpShields`
- L8872 `removeFromShield`
- L8890 `placeOnShield`
- L8913 `putUnder`
- L8941 `deckLookReplaced`
- L8948 `underPlaced`
- L8954 `fireHyperspatialTriggers`
- L8969 `setTapped`
- L8978 `moveTo`
- L8988 `putEvolutionFree`
- L9035 `evolveTask`
- L9039 `putIntoBattle`
- L9061 `lookAtTop`
- L9229 `awakenLink`
- L9273 `equipEvolveLink`
- L9309 `splitGodLink`
- L9321 `unlink`
- L9343 `removeOwnSeals`
- L9378 `soulRaid`
- L9411 `stacked`
- L9419 `withTargets`
- L9617 `abilityTasks`
- L9633 `fireElementEntered`
- L9643 `doublesLeave`
- L9650 `turnTriggers`
- L9660 `superTriggerLocked`
- L9664 `triggerFrom`
- L9735 `addSimultaneousSubject`
- L9747 `untapCreature`
- L9763 `graveWatchers`
- L9767 `awake`
- L9772 `triggerOthers`
- L9780 `whoMatches`
- L9785 `emit`
- L10175 `random`
- L10181 `shuffle`
- L10196 `topOfDeck`
- L10201 `draw`
- L10263 `deckToGrave`
- L10273 `shieldStays`
- L10277 `moveCard`
- L10600 `deckLockedBy`
- L10605 `checkStateBased`
- L10670 `gameOver`
- L10696 `sendUnderToDeckBottom`
- L10711 `avertLossFromHand`
- L10734 `avertLossDestroySelf`
- L10789 `avertLossDestroyOwn`
- L10835 `avertLossUnder`
- L10851 `avertLoss`
- L10895 `name`
- L10903 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1395 · elseMana:1399 · costPick:1409 · turnSwitch:1431 · effect:1435 · denyTriggers:1472 · confirmOptional:1492 · castSpell:1512 · spellToGrave:1630 · enterBattle:1835 · leave:2228 · commandUnseal:2236 · attackSwap:2239 · attackSwapOrder:2242 · pickTrigger:2255 · stepTrigger:2258 · abilityEnd:2283 · kirifudash:2286 · attackEnd:2302 · linkRelease:2345 · hyperize:2363 · blockStep:2384 · attackResolve:2415 · directAttack:2444 · battle:2450 · battleWon:2696 · beforeBreak:2700 · breakShields:2712 · shieldTrigger:3130 · orderShieldTriggers:3133

### execLeave
stay:3693 · foeTopParity:3696 · discardSelf:3714 · effects:3717 · flipSource:3720 · foeBreaksShield:3726 · releaseCellToHyper:3730 · tapSource:3743 · tapSelf:3746 · underSource:3749 · millCheck:3752 · shedUnder:3764 · underToDeckBottom:3779 · gearBack:3789 · awakenSelf:3799 · unflip:3802 · shedTop:3816 · seal:3830 · escape:3839 · selfToMana:3849 · destroySelf:3852 · shieldToGrave:3855 · forbiddenCores:3870 · detachGear:3880 · faceUpShieldDown:3885 · faceUpShieldToGrave:3896 · avertCost:3914 · payCards:3947 · destroyOther:3986

### execEffect
draw:4152 · addManaFromDeck:4185 · addShieldFromDeck:4187 · choose:4195 · nextSummonDiscount:4200 · sealSelf:4211 · sealToDeckBottom:4214 · useTopIfNamed:4221 · eachChosen:4236 · openPack:4243 · swapShieldsDeck:4274 · castleToHand:4291 · enterOnCards:4306 · grSideways:4321 · grTopToMana:4328 · drawPerManaCivThenBottom:4335 · drawExtra:4343 · peekTopPlay:4346 · manaThenReveal:4358 · gStrikeUsed:4375 · kingCombine:4378 · gachinkoPlay:4390 · twinSpellsThenEnter:4412 · swapElementMana:4434 · markUsed:4461 · deckTopTo:4466 · revealUntilSameCost:4540 · discardRandom:4562 · discardSwap:4606 · faceDownShieldCards:4632 · topTwoAsShield:4642 · fightEach:4657 · offerTrigger:4668 · payTopCard:4671 · paidSummon:4703 · searchEvolveOntoSource:4758 · revealTopMulticolor:4778 · kingSpellDone:4785 · destroyDuplicates:4789 · seal:4807 · repeatSummonTriggers:4811 · parityLock:4818 · stackTwo:4828 · linkGods:4850 · lockSpellCost:4874 · gachinkoRepeat:4884 · revealDistinctTypes:4917 · markUsed:4938 · lockSpellCiv:4941 · graveAuraByDestroyedCost:4958 · grTopToBottom:4975 · untapFormerUnder:4987 · underRandomToGrave:4991 · discardUnder:5005 · optional:5071 · opponentMay:5081 · sBack:5085 · ifChosen:5096 · repeat:5101 · chooseDest:5141 · revealTopAll:5161 · revealUntil:5188 · revealPairByDiscard:5252 · returnThisSpell:5262 · soulRelease:5265 · winIfLastUnder:5283 · extraTurnPerTop:5291 · moveUnderMany:5298 · revealTopLure:5334 · markCreature:5362 · swapShieldDeckTop:5366 · splitPiles:5393 · raceTopThree:5417 · tuckUnder:5447 · flipAll:5464 · flipChosenPsychic:5475 · lockCostOfChosen:5490 · hyperPerChosenCost:5501 · equipChosenWeapon:5506 · attachGear:5531 · buzzRenda:5561 · upToTimes:5601 · magibomber:5611 · attachSelfToAttacker:5645 · lookAttachAura:5650 · grPerOtherAura:5686 · moveAura:5695 · grPerExcess:5702 · recastSelf:5707 · kirikoSpells:5720 · jojoMax:5760 · magiFight:5768 · auraFromGrave:5774 · blockedFoeDown:5780 · revealUntilDestroySmaller:5785 · tapManaQuake:5796 · revealFoePickBury:5820 · budgetPutFromManaGrave:5835 · revealAllRacePutOne:5859 · holdInHyperspatial:5884 · returnHeld:5889 · equipFromHyper:5897 · chooseRace:5923 · revealSpellsUnderSelf:5945 · castSpellUnderSelf:5957 · sabakiZ:5975 · tamaseedsBecomeCreatures:5981 · zeronLink:5984 · zeronBirth:5993 · zeroFoePower:6007 · civBury:6010 · buryOrdered:6035 · voidChoice:6050 · voidPut:6086 · crossSelf:6099 · mustAttackDestroy:6101 · underShield:6108 · crossToEvent:6126 · recross:6130 · yobinionFor:6145 · evolveOntoSelf:6156 · launcherE:6183 · returnBattlers:6214 · stripAllUnder:6220 · shuffleShields:6230 · returnUnderOfChosen:6242 · deckUnderChosen:6252 · thrillingThree:6265 · lockAllBut:6273 · manual:6291 · extraTurn:6303 · foeTopCost:6310 · addCivTurn:6319 · addRaceTurn:6323 · ifTopAll:6334 · flipAnyOwn:6341 · chosenOnTop:6352 · skipRestOfTurn:6357 · ownerTopOrBottom:6366 · chooseName:6379 · useOnce:6399 · zoneGate:6404 · dSwitchFlip:6406 · janken:6412 · evolvePerOwn:6451 · drawByIllustrator:6468 · putPerOwnCost:6482 · winGame:6491 · breakShields:6495 · selfAction:6498 · turnStatic:6562 · unlinkGod:6591 · playFree:6610 · cancelAttack:6629 · flipSelf:6639 · destroyTopCard:6663 · skipBattle:6681 · swapHandMana:6684 · redrawHand:6696 · splitFate:6706 · castSelfTwin:6737 · castOwnTwin:6742 · atNextTurnStart:6761 · atTurnEnd:6762 · useAbilityOf:6766 · godLink:6811 · godUnlink:6826 · swapGraveMana:6837 · shieldForce:6846 · dynamo:6862 · shieldPlus:6873 · handPlay:6915 · revealTopUse:6951 · ninjaChange:7041 · payMana:7061 · nextUseDiscount:7073 · reorderGr:7076 · peekTopVivid:7089 · auraFromMana:7107 · gatherAuras:7121 · moveAuraToOtherGr:7122 · destroyHostAfterBlock:7142 · revealDistinctRaces:7151 · chooseUntap:7171 · countOlUse:7184 · grSummon:7192 · afterAttack:7203 · unlockHyper:7211 · drawWhenDestroyed:7216 · protectBelowChosen:7220 · ownerChoose:7227 · deckSpellDuel:7239 · stealSpells:7268 · noUntapWhileSource:7290 · pickEachCivFromGrave:7295 · revealMatching:7315 · doubleNextEnterTrigger:7340 · borrowAbilities:7343 · bottomThenEvolveSelf:7351 · skipNextUntap:7361 · shuffleElement:7368 · chooseNumber:7381 · numberFromChosen:7391 · lookAtHand:7396 · tapOrUntap:7401 · millFoeUntilCreature:7419 · civPick:7441 · echoFoeHand:7476 · popcorn:7506 · duelistLink:7531 · foeManaZero:7559 · breakAllButChosen:7562 · markLeaveIfAttacked:7568 · openToAttack:7571 · lockPair:7574 · bottomAndRevive:7581 · revealPerHit:7598 · holdTappedBySource:7605 · unblockedDynamoBreak:7608 · revealSpellToCast:7612 · foePicksMyHand:7629 · deckSameNameForChosen:7641 · colorlessExtraBreak:7646 · revealPick:7653 · handUnderCreature:7683 · formerAurasToHand:7697 · grPickSummon:7700 · formerUnderToHand:7719 · foeBuryFaceUp:7723 · putDragheartCreature:7742 · announce:7758 · loseGame:7761 · putSelfFromHand:7764 · fight:7767 · fightPair:7776 · gachinko:7813 · flipShieldFace:7841 · destroyAttackTarget:7847 · uncrossAll:7852 · millDestroyCheaper:7856 · crossFormerGears:7865 · askDiscardShield:7872 · swapBlocker:7881 · gearAndHost:7889 · forceBlock:7899 · conditional:7908 · chooseOne:7913 · lookAtTop:7947 · pickAttackTarget:7950 · redirectAttack:7966 · putSelfOnto:7981 · becomeChosen:7994 · lockAttackUpToChosenCost:8003 · enterFromGrave:8010 · castManaTwins:8013 · mekuraidDone:8049 · powerMod:8055 · grantKeyword:8078 · move:8104 · foeTappedToPile:8110 · millUntil:8116 · ownerSacrifice:8126 · bounce:8131 · toHand:8132 · shieldToHand:8133 · graveyardToHand:8134 · toMana:8135 · toGraveyard:8136 · toShield:8137 · toDeckBottom:8138 · toDeckTop:8139 · putIntoBattle:8140 · destroy:8142 · ignoreStayThisTurn:8153 · tap:8156 · untap:8163 · turnFaceDown:8170 · putSelfIntoBattle:8175 · warpSummon:8182 · shuffleDeck:8194 · graveToDeckBottom:8201 · keepOneEachToDeck:8224 · graveyardToDeck:8275 · refreshHandShields:8306 · selfUnder:8337 · underOrShieldPile:8350 · revealTopUseOr:8398 · peekTopUse:8415 · powerPerTop:8450 · revealTopCard:8457 · playRevealed:8519 · soulRaid:8543 · removeOwnSeals:8545 · equipEvolveLink:8547 · awakenLink:8550 · shieldGamble:8553 · playFromHandFree:8573

### execMove
abyss:8746 · battle:8755 · under:8775 · deckTop:8778 · deckBottom:8790 · shieldTop:8792

### emit
CARD_DRAWN:9791 · CREATURE_SUMMONED:9797 · CREATURE_DESTROYED:9891 · CARD_MOVED:9942 · CREATURE_LEFT:9982 · ATTACK_DECLARED:9994 · CREATURE_TAPPED:10025 · SHIELD_LEFT:10040 · UNDER_LEFT:10055 · CARD_TARGETED:10062 · BLOCKED:10069 · BATTLE_WON:10078 · TURN_STARTED:10095 · TURN_ENDED:10098 · BROKE_SHIELDS:10101 · SHIELD_BROKEN:10109 · SHIELD_ADDED:10114 · CARD_DISCARDED:10121 · CARD_PLAYED:10148 · SPELL_CAST:10158

