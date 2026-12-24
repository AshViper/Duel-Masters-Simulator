---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10931行）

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
- L10926 **export** fn `cancelableSource`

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
- L8601 `useFree`
- L8648 `playFree`
- L8684 `becomeTopCreature`
- L8703 `execMove`
- L8845 `popTop`
- L8868 `faceUpShields`
- L8874 `removeFromShield`
- L8892 `placeOnShield`
- L8915 `putUnder`
- L8943 `deckLookReplaced`
- L8950 `underPlaced`
- L8956 `fireHyperspatialTriggers`
- L8971 `setTapped`
- L8980 `moveTo`
- L8990 `putEvolutionFree`
- L9037 `evolveTask`
- L9041 `putIntoBattle`
- L9063 `lookAtTop`
- L9231 `awakenLink`
- L9275 `equipEvolveLink`
- L9311 `splitGodLink`
- L9323 `unlink`
- L9345 `removeOwnSeals`
- L9380 `soulRaid`
- L9413 `stacked`
- L9421 `withTargets`
- L9619 `abilityTasks`
- L9635 `fireElementEntered`
- L9645 `doublesLeave`
- L9652 `turnTriggers`
- L9662 `superTriggerLocked`
- L9666 `triggerFrom`
- L9737 `addSimultaneousSubject`
- L9749 `untapCreature`
- L9765 `graveWatchers`
- L9769 `awake`
- L9774 `triggerOthers`
- L9782 `whoMatches`
- L9787 `emit`
- L10177 `random`
- L10183 `shuffle`
- L10198 `topOfDeck`
- L10203 `draw`
- L10265 `deckToGrave`
- L10275 `shieldStays`
- L10279 `gachinkoWonBy`
- L10286 `tapPay`
- L10294 `moveCard`
- L10617 `deckLockedBy`
- L10622 `checkStateBased`
- L10687 `gameOver`
- L10713 `sendUnderToDeckBottom`
- L10728 `avertLossFromHand`
- L10751 `avertLossDestroySelf`
- L10806 `avertLossDestroyOwn`
- L10852 `avertLossUnder`
- L10868 `avertLoss`
- L10912 `name`
- L10920 `log`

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
draw:4152 · addManaFromDeck:4185 · addShieldFromDeck:4187 · choose:4195 · nextSummonDiscount:4200 · sealSelf:4211 · sealToDeckBottom:4214 · useTopIfNamed:4221 · eachChosen:4236 · openPack:4243 · swapShieldsDeck:4274 · castleToHand:4291 · enterOnCards:4306 · grSideways:4321 · grTopToMana:4328 · drawPerManaCivThenBottom:4335 · drawExtra:4343 · peekTopPlay:4346 · manaThenReveal:4358 · gStrikeUsed:4375 · kingCombine:4378 · gachinkoPlay:4390 · twinSpellsThenEnter:4412 · swapElementMana:4434 · markUsed:4461 · deckTopTo:4466 · revealUntilSameCost:4540 · discardRandom:4562 · discardSwap:4606 · faceDownShieldCards:4632 · topTwoAsShield:4642 · fightEach:4657 · offerTrigger:4668 · payTopCard:4671 · paidSummon:4703 · searchEvolveOntoSource:4758 · revealTopMulticolor:4778 · kingSpellDone:4785 · destroyDuplicates:4789 · seal:4807 · repeatSummonTriggers:4811 · parityLock:4818 · stackTwo:4828 · linkGods:4850 · lockSpellCost:4874 · gachinkoRepeat:4884 · revealDistinctTypes:4918 · markUsed:4939 · lockSpellCiv:4942 · graveAuraByDestroyedCost:4959 · grTopToBottom:4976 · untapFormerUnder:4988 · underRandomToGrave:4992 · discardUnder:5006 · optional:5072 · opponentMay:5082 · sBack:5086 · ifChosen:5097 · repeat:5102 · chooseDest:5142 · revealTopAll:5162 · revealUntil:5189 · revealPairByDiscard:5253 · returnThisSpell:5263 · soulRelease:5266 · winIfLastUnder:5284 · extraTurnPerTop:5292 · moveUnderMany:5299 · revealTopLure:5335 · markCreature:5363 · swapShieldDeckTop:5367 · splitPiles:5394 · raceTopThree:5418 · tuckUnder:5448 · flipAll:5465 · flipChosenPsychic:5476 · lockCostOfChosen:5491 · hyperPerChosenCost:5502 · equipChosenWeapon:5507 · attachGear:5532 · buzzRenda:5562 · upToTimes:5602 · magibomber:5612 · attachSelfToAttacker:5646 · lookAttachAura:5651 · grPerOtherAura:5687 · moveAura:5696 · grPerExcess:5703 · recastSelf:5708 · kirikoSpells:5721 · jojoMax:5761 · magiFight:5769 · auraFromGrave:5775 · blockedFoeDown:5781 · revealUntilDestroySmaller:5786 · tapManaQuake:5797 · revealFoePickBury:5821 · budgetPutFromManaGrave:5836 · revealAllRacePutOne:5860 · holdInHyperspatial:5885 · returnHeld:5890 · equipFromHyper:5898 · chooseRace:5924 · revealSpellsUnderSelf:5946 · castSpellUnderSelf:5958 · sabakiZ:5976 · tamaseedsBecomeCreatures:5982 · zeronLink:5985 · zeronBirth:5994 · zeroFoePower:6008 · civBury:6011 · buryOrdered:6036 · voidChoice:6051 · voidPut:6087 · crossSelf:6100 · mustAttackDestroy:6102 · underShield:6109 · crossToEvent:6127 · recross:6131 · yobinionFor:6146 · evolveOntoSelf:6157 · launcherE:6184 · returnBattlers:6215 · stripAllUnder:6221 · shuffleShields:6231 · returnUnderOfChosen:6243 · deckUnderChosen:6253 · thrillingThree:6266 · lockAllBut:6274 · manual:6292 · extraTurn:6304 · foeTopCost:6311 · addCivTurn:6320 · addRaceTurn:6324 · ifTopAll:6335 · flipAnyOwn:6342 · chosenOnTop:6353 · skipRestOfTurn:6358 · ownerTopOrBottom:6367 · chooseName:6380 · useOnce:6400 · zoneGate:6405 · dSwitchFlip:6407 · janken:6413 · evolvePerOwn:6452 · drawByIllustrator:6469 · putPerOwnCost:6483 · winGame:6492 · breakShields:6496 · selfAction:6499 · turnStatic:6563 · unlinkGod:6592 · playFree:6611 · cancelAttack:6630 · flipSelf:6640 · destroyTopCard:6664 · skipBattle:6682 · swapHandMana:6685 · redrawHand:6697 · splitFate:6707 · castSelfTwin:6738 · castOwnTwin:6743 · atNextTurnStart:6762 · atTurnEnd:6763 · useAbilityOf:6767 · godLink:6812 · godUnlink:6827 · swapGraveMana:6838 · shieldForce:6847 · dynamo:6863 · shieldPlus:6874 · handPlay:6916 · revealTopUse:6952 · ninjaChange:7042 · payMana:7062 · nextUseDiscount:7074 · reorderGr:7077 · peekTopVivid:7090 · auraFromMana:7108 · gatherAuras:7122 · moveAuraToOtherGr:7123 · destroyHostAfterBlock:7143 · revealDistinctRaces:7152 · chooseUntap:7172 · countOlUse:7185 · grSummon:7193 · afterAttack:7204 · unlockHyper:7212 · drawWhenDestroyed:7217 · protectBelowChosen:7221 · ownerChoose:7228 · deckSpellDuel:7240 · stealSpells:7269 · noUntapWhileSource:7291 · pickEachCivFromGrave:7296 · revealMatching:7316 · doubleNextEnterTrigger:7341 · borrowAbilities:7344 · bottomThenEvolveSelf:7352 · skipNextUntap:7362 · shuffleElement:7369 · chooseNumber:7382 · numberFromChosen:7392 · lookAtHand:7397 · tapOrUntap:7402 · millFoeUntilCreature:7420 · civPick:7442 · echoFoeHand:7477 · popcorn:7507 · duelistLink:7532 · foeManaZero:7560 · breakAllButChosen:7563 · markLeaveIfAttacked:7569 · openToAttack:7572 · lockPair:7575 · bottomAndRevive:7582 · revealPerHit:7599 · holdTappedBySource:7606 · unblockedDynamoBreak:7609 · revealSpellToCast:7613 · foePicksMyHand:7630 · deckSameNameForChosen:7642 · colorlessExtraBreak:7647 · revealPick:7654 · handUnderCreature:7684 · formerAurasToHand:7698 · grPickSummon:7701 · formerUnderToHand:7720 · foeBuryFaceUp:7724 · putDragheartCreature:7743 · announce:7759 · loseGame:7762 · putSelfFromHand:7765 · fight:7768 · fightPair:7777 · gachinko:7814 · flipShieldFace:7843 · destroyAttackTarget:7849 · uncrossAll:7854 · millDestroyCheaper:7858 · crossFormerGears:7867 · askDiscardShield:7874 · swapBlocker:7883 · gearAndHost:7891 · forceBlock:7901 · conditional:7910 · chooseOne:7915 · lookAtTop:7949 · pickAttackTarget:7952 · redirectAttack:7968 · putSelfOnto:7983 · becomeChosen:7996 · lockAttackUpToChosenCost:8005 · enterFromGrave:8012 · castManaTwins:8015 · mekuraidDone:8051 · powerMod:8057 · grantKeyword:8080 · move:8106 · foeTappedToPile:8112 · millUntil:8118 · ownerSacrifice:8128 · bounce:8133 · toHand:8134 · shieldToHand:8135 · graveyardToHand:8136 · toMana:8137 · toGraveyard:8138 · toShield:8139 · toDeckBottom:8140 · toDeckTop:8141 · putIntoBattle:8142 · destroy:8144 · ignoreStayThisTurn:8155 · tap:8158 · untap:8165 · turnFaceDown:8172 · putSelfIntoBattle:8177 · warpSummon:8184 · shuffleDeck:8196 · graveToDeckBottom:8203 · keepOneEachToDeck:8226 · graveyardToDeck:8277 · refreshHandShields:8308 · selfUnder:8339 · underOrShieldPile:8352 · revealTopUseOr:8400 · peekTopUse:8417 · powerPerTop:8452 · revealTopCard:8459 · playRevealed:8521 · soulRaid:8545 · removeOwnSeals:8547 · equipEvolveLink:8549 · awakenLink:8552 · shieldGamble:8555 · playFromHandFree:8575

### execMove
abyss:8748 · battle:8757 · under:8777 · deckTop:8780 · deckBottom:8792 · shieldTop:8794

### emit
CARD_DRAWN:9793 · CREATURE_SUMMONED:9799 · CREATURE_DESTROYED:9893 · CARD_MOVED:9944 · CREATURE_LEFT:9984 · ATTACK_DECLARED:9996 · CREATURE_TAPPED:10027 · SHIELD_LEFT:10042 · UNDER_LEFT:10057 · CARD_TARGETED:10064 · BLOCKED:10071 · BATTLE_WON:10080 · TURN_STARTED:10097 · TURN_ENDED:10100 · BROKE_SHIELDS:10103 · SHIELD_BROKEN:10111 · SHIELD_ADDED:10116 · CARD_DISCARDED:10123 · CARD_PLAYED:10150 · SPELL_CAST:10160

