---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10566行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L121 **export** interface `ApplyResult`
- L126 **export** fn `applyAction`
- L130 fn `applyOne`
- L145 **export** class `IllegalAction`
- L147 interface `Response`
- L219 **export** fn `describeTrigger`
- L229 **export** interface `PendingEffectItem`
- L241 **export** fn `pendingEffectList`
- L267 fn `civAssignable`
- L284 fn `bindSubjectFilters`
- L318 fn `bindCondition`
- L325 fn `bindEvent`
- L361 fn `bindChosen`
- L370 **export** class `Ctx`
- L10561 **export** fn `cancelableSource`

## メソッド

- L383 `handle`
- L508 `manualMoveByRule`
- L548 `manual`
- L556 `nextPhase`
- L563 `enterPhase`
- L569 `runPhase`
- L718 `turnSwitch`
- L776 `chargeMana`
- L789 `auraAttached`
- L799 `playCard`
- L913 `picksOwnShields`
- L919 `playAlt`
- L939 `payAlt`
- L1029 `battleBonus`
- L1048 `attack`
- L1086 `respond`
- L1109 `run`
- L1145 `insertFront`
- L1149 `flushTriggers`
- L1170 `faceDownUntapped`
- L1174 `offerHandTriggers`
- L1231 `pickManaToUntap`
- L1247 `gateCandidates`
- L1254 `gateReady`
- L1264 `fireZoneGates`
- L1280 `execZoneGate`
- L1323 `addTrigger`
- L1328 `execPickTrigger`
- L1354 `takeResponse`
- L1361 `holdDiscard`
- L1374 `noteUse`
- L1379 `effectTasks`
- L1384 `exec`
- L2994 `hasShieldTrigger`
- L3000 `execShieldTrigger`
- L3060 `spellTriggerGranted`
- L3067 `chosenCount`
- L3074 `conditionalTrigger`
- L3083 `execAttackSwap`
- L3167 `carryAttackCount`
- L3176 `stackFromBattle`
- L3207 `execCommandUnseal`
- L3264 `finalField`
- L3270 `sealsLocked`
- L3279 `sealCard`
- L3298 `afterSealRemoved`
- L3326 `crossGear`
- L3333 `godLinkHeads`
- L3350 `linkGod`
- L3361 `checkForcedAttack`
- L3367 `gearFromUnder`
- L3384 `godHead`
- L3388 `execLeave`
- L3900 `payCandidates`
- L3958 `discardingPlayer`
- L3964 `execEffect`
- L8295 `useFree`
- L8342 `playFree`
- L8378 `becomeTopCreature`
- L8397 `execMove`
- L8539 `popTop`
- L8562 `faceUpShields`
- L8568 `removeFromShield`
- L8586 `placeOnShield`
- L8609 `putUnder`
- L8637 `deckLookReplaced`
- L8644 `underPlaced`
- L8650 `fireHyperspatialTriggers`
- L8665 `setTapped`
- L8674 `moveTo`
- L8684 `putEvolutionFree`
- L8731 `evolveTask`
- L8735 `putIntoBattle`
- L8757 `lookAtTop`
- L8916 `awakenLink`
- L8960 `equipEvolveLink`
- L8995 `unlink`
- L9017 `removeOwnSeals`
- L9052 `soulRaid`
- L9085 `stacked`
- L9093 `withTargets`
- L9285 `abilityTasks`
- L9301 `fireElementEntered`
- L9311 `doublesLeave`
- L9318 `turnTriggers`
- L9328 `superTriggerLocked`
- L9332 `triggerFrom`
- L9402 `addSimultaneousSubject`
- L9414 `untapCreature`
- L9430 `graveWatchers`
- L9434 `awake`
- L9439 `triggerOthers`
- L9447 `whoMatches`
- L9452 `emit`
- L9843 `random`
- L9849 `shuffle`
- L9864 `topOfDeck`
- L9869 `draw`
- L9931 `deckToGrave`
- L9941 `shieldStays`
- L9945 `moveCard`
- L10252 `deckLockedBy`
- L10257 `checkStateBased`
- L10322 `gameOver`
- L10348 `sendUnderToDeckBottom`
- L10363 `avertLossFromHand`
- L10386 `avertLossDestroySelf`
- L10441 `avertLossDestroyOwn`
- L10487 `avertLossUnder`
- L10503 `avertLoss`
- L10547 `name`
- L10555 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:387 · CROSS:389 · HYPERIZE:402 · CANCEL_EFFECT:411 · CONCEDE:421 · MANUAL_MOVE:424 · MANUAL_TAP:435 · MANUAL_DRAW:440 · MANUAL_SHUFFLE:445 · MANUAL_POWER:450 · MANUAL_LOG:455 · NEXT_PHASE:465 · END_TURN:468 · CHARGE_MANA:471 · PLAY_CARD:473 · ATTACK:476 · TAP_ABILITY:478

### runPhase
start:576 · draw:663 · end:673

### exec
phase:1387 · elseMana:1391 · costPick:1401 · turnSwitch:1423 · effect:1427 · denyTriggers:1464 · confirmOptional:1484 · castSpell:1504 · spellToGrave:1622 · enterBattle:1810 · leave:2186 · commandUnseal:2189 · attackSwap:2192 · attackSwapOrder:2195 · pickTrigger:2208 · stepTrigger:2211 · abilityEnd:2236 · kirifudash:2239 · attackEnd:2255 · linkRelease:2298 · hyperize:2316 · blockStep:2337 · attackResolve:2368 · directAttack:2397 · battle:2403 · battleWon:2610 · beforeBreak:2614 · breakShields:2622 · shieldTrigger:2971 · orderShieldTriggers:2974

### execLeave
stay:3531 · foeTopParity:3534 · effects:3552 · flipSource:3555 · foeBreaksShield:3561 · releaseCellToHyper:3565 · tapSource:3578 · tapSelf:3581 · millCheck:3584 · shedUnder:3596 · underToDeckBottom:3611 · gearBack:3621 · awakenSelf:3631 · unflip:3634 · shedTop:3648 · seal:3662 · escape:3671 · selfToMana:3681 · destroySelf:3684 · shieldToGrave:3687 · forbiddenCores:3702 · detachGear:3712 · faceUpShieldDown:3717 · faceUpShieldToGrave:3728 · avertCost:3746 · payCards:3779 · destroyOther:3818

### execEffect
draw:3974 · addManaFromDeck:4007 · addShieldFromDeck:4009 · choose:4017 · nextSummonDiscount:4022 · sealSelf:4033 · sealToDeckBottom:4036 · useTopIfNamed:4043 · eachChosen:4058 · openPack:4065 · swapShieldsDeck:4096 · castleToHand:4113 · enterOnCards:4128 · grSideways:4143 · grTopToMana:4150 · drawPerManaCivThenBottom:4157 · drawExtra:4165 · peekTopPlay:4168 · manaThenReveal:4180 · gStrikeUsed:4197 · kingCombine:4200 · gachinkoPlay:4212 · twinSpellsThenEnter:4234 · swapElementMana:4256 · markUsed:4283 · deckTopTo:4288 · revealUntilSameCost:4361 · discardRandom:4383 · discardSwap:4422 · faceDownShieldCards:4448 · topTwoAsShield:4458 · fightEach:4473 · payTopCard:4484 · paidSummon:4515 · searchEvolveOntoSource:4570 · revealTopMulticolor:4590 · kingSpellDone:4597 · destroyDuplicates:4601 · seal:4619 · repeatSummonTriggers:4623 · parityLock:4630 · stackTwo:4640 · linkGods:4662 · lockSpellCost:4686 · gachinkoRepeat:4696 · revealDistinctTypes:4728 · markUsed:4749 · lockSpellCiv:4752 · graveAuraByDestroyedCost:4769 · grTopToBottom:4786 · untapFormerUnder:4798 · underRandomToGrave:4802 · discardUnder:4816 · optional:4882 · opponentMay:4892 · sBack:4896 · ifChosen:4907 · repeat:4912 · chooseDest:4945 · revealTopAll:4965 · revealUntil:4992 · revealPairByDiscard:5055 · returnThisSpell:5065 · soulRelease:5068 · winIfLastUnder:5086 · extraTurnPerTop:5094 · moveUnderMany:5101 · revealTopLure:5137 · markCreature:5165 · swapShieldDeckTop:5169 · splitPiles:5196 · raceTopThree:5220 · tuckUnder:5250 · flipAll:5267 · flipChosenPsychic:5278 · lockCostOfChosen:5293 · hyperPerChosenCost:5304 · equipChosenWeapon:5309 · attachGear:5334 · buzzRenda:5364 · upToTimes:5404 · magibomber:5414 · attachSelfToAttacker:5448 · lookAttachAura:5453 · grPerOtherAura:5489 · moveAura:5498 · grPerExcess:5505 · recastSelf:5510 · kirikoSpells:5523 · jojoMax:5563 · magiFight:5571 · auraFromGrave:5577 · blockedFoeDown:5583 · revealUntilDestroySmaller:5588 · tapManaQuake:5599 · revealFoePickBury:5623 · budgetPutFromManaGrave:5638 · revealAllRacePutOne:5662 · holdInHyperspatial:5687 · returnHeld:5692 · equipFromHyper:5700 · chooseRace:5726 · revealSpellsUnderSelf:5744 · castSpellUnderSelf:5756 · sabakiZ:5774 · tamaseedsBecomeCreatures:5780 · zeronLink:5783 · zeronBirth:5792 · zeroFoePower:5806 · civBury:5809 · buryOrdered:5834 · voidChoice:5849 · voidPut:5885 · crossSelf:5898 · mustAttackDestroy:5900 · underShield:5907 · crossToEvent:5925 · recross:5929 · yobinionFor:5944 · evolveOntoSelf:5955 · launcherE:5982 · lockAllBut:6013 · manual:6031 · extraTurn:6043 · foeTopCost:6050 · addRaceTurn:6059 · ifTopAll:6070 · flipAnyOwn:6077 · chosenOnTop:6088 · skipRestOfTurn:6093 · ownerTopOrBottom:6102 · chooseName:6115 · useOnce:6135 · zoneGate:6140 · dSwitchFlip:6142 · janken:6148 · evolvePerOwn:6187 · drawByIllustrator:6204 · putPerOwnCost:6218 · winGame:6227 · breakShields:6231 · selfAction:6234 · turnStatic:6298 · playFree:6327 · cancelAttack:6344 · flipSelf:6354 · destroyTopCard:6378 · skipBattle:6396 · swapHandMana:6399 · redrawHand:6411 · splitFate:6421 · castSelfTwin:6452 · castOwnTwin:6457 · atNextTurnStart:6476 · atTurnEnd:6477 · useAbilityOf:6481 · godLink:6526 · godUnlink:6541 · swapGraveMana:6559 · shieldForce:6568 · dynamo:6584 · shieldPlus:6595 · handPlay:6637 · revealTopUse:6673 · ninjaChange:6763 · payMana:6783 · nextUseDiscount:6795 · reorderGr:6798 · peekTopVivid:6811 · auraFromMana:6829 · gatherAuras:6843 · moveAuraToOtherGr:6844 · destroyHostAfterBlock:6864 · revealDistinctRaces:6873 · chooseUntap:6893 · countOlUse:6906 · grSummon:6914 · afterAttack:6925 · unlockHyper:6933 · drawWhenDestroyed:6938 · protectBelowChosen:6942 · ownerChoose:6949 · deckSpellDuel:6961 · stealSpells:6990 · noUntapWhileSource:7012 · pickEachCivFromGrave:7017 · revealMatching:7037 · doubleNextEnterTrigger:7060 · borrowAbilities:7063 · bottomThenEvolveSelf:7071 · skipNextUntap:7081 · shuffleElement:7088 · chooseNumber:7101 · numberFromChosen:7111 · lookAtHand:7116 · tapOrUntap:7121 · millFoeUntilCreature:7139 · civPick:7161 · echoFoeHand:7196 · popcorn:7226 · duelistLink:7251 · foeManaZero:7279 · breakAllButChosen:7282 · markLeaveIfAttacked:7288 · bottomAndRevive:7291 · revealPerHit:7308 · holdTappedBySource:7315 · unblockedDynamoBreak:7318 · revealSpellToCast:7322 · foePicksMyHand:7339 · deckSameNameForChosen:7351 · colorlessExtraBreak:7356 · revealPick:7363 · handUnderCreature:7393 · formerAurasToHand:7407 · grPickSummon:7410 · formerUnderToHand:7429 · foeBuryFaceUp:7433 · putDragheartCreature:7452 · announce:7468 · loseGame:7471 · putSelfFromHand:7474 · fight:7477 · fightPair:7486 · gachinko:7523 · flipShieldFace:7551 · destroyAttackTarget:7557 · uncrossAll:7562 · millDestroyCheaper:7566 · crossFormerGears:7575 · askDiscardShield:7582 · swapBlocker:7591 · gearAndHost:7599 · forceBlock:7609 · conditional:7618 · chooseOne:7623 · lookAtTop:7657 · pickAttackTarget:7660 · redirectAttack:7676 · putSelfOnto:7691 · becomeChosen:7704 · lockAttackUpToChosenCost:7713 · enterFromGrave:7720 · castManaTwins:7723 · mekuraidDone:7759 · powerMod:7765 · grantKeyword:7788 · move:7814 · foeTappedToPile:7820 · millUntil:7826 · ownerSacrifice:7836 · bounce:7841 · toHand:7842 · shieldToHand:7843 · graveyardToHand:7844 · toMana:7845 · toGraveyard:7846 · toShield:7847 · toDeckBottom:7848 · toDeckTop:7849 · putIntoBattle:7850 · destroy:7852 · ignoreStayThisTurn:7862 · tap:7865 · untap:7871 · turnFaceDown:7878 · putSelfIntoBattle:7883 · warpSummon:7890 · shuffleDeck:7902 · graveToDeckBottom:7909 · keepOneEachToDeck:7932 · graveyardToDeck:7983 · refreshHandShields:8014 · selfUnder:8045 · underOrShieldPile:8058 · revealTopUseOr:8106 · peekTopUse:8123 · revealTopCard:8158 · playRevealed:8215 · soulRaid:8239 · removeOwnSeals:8241 · equipEvolveLink:8243 · awakenLink:8246 · shieldGamble:8249 · playFromHandFree:8269

### execMove
abyss:8442 · battle:8451 · under:8471 · deckTop:8474 · deckBottom:8486 · shieldTop:8488

### emit
CARD_DRAWN:9458 · CREATURE_SUMMONED:9464 · CREATURE_DESTROYED:9558 · CARD_MOVED:9607 · CREATURE_LEFT:9646 · ATTACK_DECLARED:9658 · CREATURE_TAPPED:9689 · SHIELD_LEFT:9704 · UNDER_LEFT:9719 · CARD_TARGETED:9726 · BLOCKED:9733 · BATTLE_WON:9747 · TURN_STARTED:9763 · TURN_ENDED:9766 · BROKE_SHIELDS:9769 · SHIELD_BROKEN:9777 · SHIELD_ADDED:9782 · CARD_DISCARDED:9789 · CARD_PLAYED:9816 · SPELL_CAST:9826

