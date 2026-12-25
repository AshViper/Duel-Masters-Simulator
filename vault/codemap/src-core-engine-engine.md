---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/engine/engine.ts（11103行）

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
- L324 fn `bindCondition`
- L331 fn `bindEvent`
- L367 fn `bindChosen`
- L376 **export** class `Ctx`
- L11098 **export** fn `cancelableSource`

## メソッド

- L389 `handle`
- L517 `manualMoveByRule`
- L557 `manual`
- L565 `nextPhase`
- L572 `enterPhase`
- L578 `runPhase`
- L727 `turnSwitch`
- L787 `chargeMana`
- L800 `auraAttached`
- L810 `playCard`
- L925 `picksOwnShields`
- L931 `playAlt`
- L951 `payAlt`
- L1041 `battleBonus`
- L1060 `attack`
- L1098 `respond`
- L1121 `run`
- L1157 `insertFront`
- L1161 `flushTriggers`
- L1182 `faceDownUntapped`
- L1186 `offerHandTriggers`
- L1243 `pickManaToUntap`
- L1259 `gateCandidates`
- L1266 `gateReady`
- L1276 `fireZoneGates`
- L1292 `execZoneGate`
- L1336 `gachinkoCost`
- L1341 `gachinkoBottom`
- L1347 `addTrigger`
- L1352 `execPickTrigger`
- L1378 `takeResponse`
- L1385 `holdDiscard`
- L1398 `noteUse`
- L1403 `effectTasks`
- L1408 `exec`
- L3186 `hasShieldTrigger`
- L3192 `execShieldTrigger`
- L3252 `spellTriggerGranted`
- L3259 `chosenCount`
- L3266 `conditionalTrigger`
- L3275 `execAttackSwap`
- L3359 `carryAttackCount`
- L3368 `stackFromBattle`
- L3399 `execCommandUnseal`
- L3456 `finalField`
- L3462 `sealsLocked`
- L3471 `sealCard`
- L3490 `afterSealRemoved`
- L3518 `crossGear`
- L3525 `godLinkHeads`
- L3544 `linkGod`
- L3555 `checkForcedAttack`
- L3561 `gearFromUnder`
- L3578 `godHead`
- L3582 `execLeave`
- L4143 `payCandidates`
- L4206 `discardingPlayer`
- L4212 `execEffect`
- L8714 `useFree`
- L8761 `playFree`
- L8797 `becomeTopCreature`
- L8816 `execMove`
- L8958 `popTop`
- L8981 `faceUpShields`
- L8987 `removeFromShield`
- L9006 `selfUntargetable`
- L9013 `placeOnShield`
- L9036 `putUnder`
- L9064 `deckLookReplaced`
- L9071 `underPlaced`
- L9077 `fireHyperspatialTriggers`
- L9092 `setTapped`
- L9101 `moveTo`
- L9111 `putEvolutionFree`
- L9158 `evolveTask`
- L9162 `putIntoBattle`
- L9184 `lookAtTop`
- L9353 `awakenLink`
- L9397 `equipEvolveLink`
- L9433 `splitGodLink`
- L9445 `unlink`
- L9468 `removeOwnSeals`
- L9503 `soulRaid`
- L9536 `stacked`
- L9544 `withTargets`
- L9743 `abilityTasks`
- L9759 `fireElementEntered`
- L9769 `doublesLeave`
- L9776 `turnTriggers`
- L9786 `superTriggerLocked`
- L9790 `triggerFrom`
- L9879 `addSimultaneousSubject`
- L9891 `untapCreature`
- L9907 `graveWatchers`
- L9911 `awake`
- L9916 `triggerOthers`
- L9924 `whoMatches`
- L9929 `emit`
- L10320 `random`
- L10326 `shuffle`
- L10341 `shuffled`
- L10351 `topOfDeck`
- L10356 `draw`
- L10418 `deckToGrave`
- L10428 `shieldStays`
- L10432 `gachinkoWonBy`
- L10439 `tapPay`
- L10447 `moveCard`
- L10791 `deckLockedBy`
- L10796 `checkStateBased`
- L10861 `gameOver`
- L10889 `sendUnderToDeckBottom`
- L10904 `avertLossFromHand`
- L10927 `avertLossDestroySelf`
- L10982 `avertLossDestroyOwn`
- L11028 `avertLossUnder`
- L11044 `avertLoss`
- L11084 `name`
- L11092 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:393 · CROSS:395 · HYPERIZE:408 · CANCEL_EFFECT:417 · CONCEDE:427 · MANUAL_MOVE:430 · MANUAL_TAP:441 · MANUAL_DRAW:446 · MANUAL_SHUFFLE:451 · MANUAL_POWER:456 · MANUAL_LOG:461 · NEXT_PHASE:471 · END_TURN:474 · CHARGE_MANA:477 · PLAY_CARD:479 · ATTACK:482 · TAP_ABILITY:484

### runPhase
start:585 · draw:672 · end:682

### exec
phase:1411 · elseMana:1415 · costPick:1425 · turnSwitch:1447 · effect:1451 · denyTriggers:1488 · confirmOptional:1508 · castSpell:1528 · spellToGrave:1646 · enterBattle:1852 · leave:2248 · commandUnseal:2256 · attackSwap:2259 · attackSwapOrder:2262 · pickTrigger:2275 · stepTrigger:2278 · abilityEnd:2303 · kirifudash:2306 · attackEnd:2322 · linkRelease:2365 · hyperize:2383 · blockStep:2404 · attackResolve:2435 · directAttack:2464 · battle:2470 · battleWon:2720 · beforeBreak:2729 · breakShields:2741 · shieldTrigger:3163 · orderShieldTriggers:3166

### execLeave
stay:3744 · foeTopParity:3747 · discardSelf:3765 · effects:3768 · flipSource:3771 · foeBreaksShield:3777 · releaseCellToHyper:3781 · tapSource:3794 · tapSelf:3797 · underSource:3800 · millCheck:3803 · shedUnder:3815 · underToDeckBottom:3830 · gearBack:3840 · awakenSelf:3850 · unflip:3853 · shedTop:3869 · seal:3883 · escape:3892 · selfToMana:3902 · destroySelf:3905 · shieldToGrave:3908 · forbiddenCores:3923 · detachGear:3933 · faceUpShieldDown:3938 · faceUpShieldToGrave:3949 · avertCost:3967 · payCards:4000 · destroyOther:4040

### execEffect
draw:4222 · addManaFromDeck:4255 · addShieldFromDeck:4257 · choose:4265 · nextSummonDiscount:4270 · sealSelf:4281 · sealToDeckBottom:4284 · useTopIfNamed:4291 · eachChosen:4306 · openPack:4313 · swapShieldsDeck:4344 · castleToHand:4361 · enterOnCards:4376 · grSideways:4391 · grTopToMana:4398 · drawPerManaCivThenBottom:4405 · drawExtra:4413 · peekTopPlay:4416 · manaThenReveal:4428 · gStrikeUsed:4445 · kingCombine:4448 · gachinkoPlay:4464 · twinSpellsThenEnter:4486 · swapElementMana:4508 · markUsed:4535 · deckTopTo:4540 · revealUntilSameCost:4614 · discardRandom:4636 · discardSwap:4681 · faceDownShieldCards:4707 · topTwoAsShield:4717 · fightEach:4732 · offerTrigger:4743 · payTopCard:4746 · paidSummon:4778 · searchEvolveOntoSource:4833 · revealTopMulticolor:4853 · kingSpellDone:4860 · destroyDuplicates:4864 · seal:4882 · repeatSummonTriggers:4886 · parityLock:4893 · stackTwo:4903 · linkGods:4925 · lockSpellCost:4949 · gachinkoRepeat:4959 · revealDistinctTypes:4993 · markUsed:5014 · lockSpellCiv:5017 · graveAuraByDestroyedCost:5034 · grTopToBottom:5051 · untapFormerUnder:5063 · underRandomToGrave:5067 · discardUnder:5081 · optional:5149 · opponentMay:5159 · sBack:5163 · ifChosen:5174 · repeat:5179 · chooseDest:5221 · revealTopAll:5241 · revealUntil:5268 · revealPairByDiscard:5336 · returnThisSpell:5346 · soulRelease:5352 · winIfLastUnder:5371 · extraTurnPerTop:5379 · moveUnderMany:5386 · revealTopLure:5422 · markCreature:5450 · swapShieldDeckTop:5454 · splitPiles:5481 · raceTopThree:5505 · tuckUnder:5535 · flipAll:5552 · flipChosenPsychic:5563 · lockCostOfChosen:5578 · hyperPerChosenCost:5589 · equipChosenWeapon:5594 · attachGear:5619 · buzzRenda:5649 · upToTimes:5689 · magibomber:5699 · attachSelfToAttacker:5733 · lookAttachAura:5738 · grPerOtherAura:5774 · moveAura:5783 · grPerExcess:5790 · recastSelf:5795 · kirikoSpells:5808 · jojoMax:5848 · magiFight:5856 · auraFromGrave:5862 · blockedFoeDown:5868 · revealUntilDestroySmaller:5873 · tapManaQuake:5884 · revealFoePickBury:5908 · budgetPutFromManaGrave:5923 · revealAllRacePutOne:5947 · holdInHyperspatial:5972 · returnHeld:5977 · equipFromHyper:5985 · chooseRace:6011 · revealSpellsUnderSelf:6033 · castSpellUnderSelf:6045 · sabakiZ:6063 · tamaseedsBecomeCreatures:6069 · zeronLink:6072 · zeronBirth:6081 · zeroFoePower:6095 · civBury:6098 · buryOrdered:6123 · voidChoice:6138 · voidPut:6174 · crossSelf:6187 · mustAttackDestroy:6189 · underShield:6196 · crossToEvent:6214 · recross:6218 · yobinionFor:6233 · evolveOntoSelf:6244 · launcherE:6271 · returnBattlers:6302 · stripAllUnder:6308 · shuffleShields:6318 · returnUnderOfChosen:6330 · deckUnderChosen:6340 · thrillingThree:6353 · lockAllBut:6361 · manual:6379 · extraTurn:6391 · foeTopCost:6398 · addCivTurn:6407 · addRaceTurn:6411 · ifTopAll:6422 · flipAnyOwn:6429 · chosenOnTop:6440 · skipRestOfTurn:6445 · ownerTopOrBottom:6454 · chooseName:6467 · useOnce:6487 · zoneGate:6492 · dSwitchFlip:6494 · janken:6500 · evolvePerOwn:6539 · drawByIllustrator:6556 · putPerOwnCost:6570 · winGame:6579 · breakShields:6583 · doubleAttackTriggers:6586 · selfAction:6590 · turnStatic:6654 · unlinkGod:6683 · playFree:6702 · cancelAttack:6721 · flipSelf:6731 · destroyTopCard:6759 · skipBattle:6777 · swapHandMana:6780 · redrawHand:6792 · splitFate:6802 · castSelfTwin:6833 · castOwnTwin:6838 · atNextTurnStart:6857 · atTurnEnd:6858 · useAbilityOf:6862 · godLink:6907 · godUnlink:6922 · swapGraveMana:6933 · shieldForce:6942 · dynamo:6958 · shieldPlus:6969 · handPlay:7011 · revealTopUse:7047 · ninjaChange:7137 · payMana:7157 · nextUseDiscount:7169 · reorderGr:7172 · peekTopVivid:7185 · auraFromMana:7203 · gatherAuras:7217 · moveAuraToOtherGr:7218 · destroyHostAfterBlock:7238 · revealDistinctRaces:7247 · chooseUntap:7267 · countOlUse:7280 · grSummon:7288 · afterAttack:7299 · unlockHyper:7307 · drawWhenDestroyed:7312 · protectBelowChosen:7316 · ownerChoose:7323 · deckSpellDuel:7335 · stealSpells:7364 · noUntapWhileSource:7386 · pickEachCivFromGrave:7391 · revealMatching:7411 · doubleNextEnterTrigger:7436 · borrowAbilities:7439 · bottomThenEvolveSelf:7447 · skipNextUntap:7457 · shuffleElement:7464 · chooseNumber:7477 · numberFromChosen:7487 · lookAtHand:7492 · tapOrUntap:7497 · millFoeUntilCreature:7515 · civPick:7537 · echoFoeHand:7572 · popcorn:7602 · duelistLink:7627 · foeManaZero:7655 · breakAllButChosen:7658 · markLeaveIfAttacked:7664 · openToAttack:7667 · lockPair:7670 · bottomAndRevive:7677 · revealPerHit:7694 · holdTappedBySource:7701 · unblockedDynamoBreak:7704 · revealSpellToCast:7708 · foePicksMyHand:7725 · deckSameNameForChosen:7737 · colorlessExtraBreak:7742 · revealPick:7749 · handUnderCreature:7779 · formerAurasToHand:7793 · grPickSummon:7796 · formerUnderToHand:7815 · foeBuryFaceUp:7819 · putDragheartCreature:7838 · announce:7854 · loseGame:7857 · putSelfFromHand:7860 · fight:7863 · fightPair:7872 · gachinko:7909 · flipShieldFace:7938 · destroyAttackTarget:7944 · uncrossAll:7949 · millDestroyCheaper:7953 · crossFormerGears:7962 · askDiscardShield:7969 · swapBlocker:7978 · gearAndHost:7986 · forceBlock:7996 · conditional:8005 · chooseOne:8010 · lookAtTop:8044 · pickAttackTarget:8047 · redirectAttack:8063 · putSelfOnto:8078 · becomeChosen:8091 · lockAttackUpToChosenCost:8100 · enterFromGrave:8107 · castManaTwins:8110 · mekuraidDone:8146 · powerMod:8152 · grantKeyword:8175 · move:8201 · foeTappedToPile:8207 · millUntil:8213 · ownerSacrifice:8223 · bounce:8228 · toHand:8229 · shieldToHand:8230 · graveyardToHand:8231 · toMana:8232 · toGraveyard:8233 · toShield:8234 · toDeckBottom:8235 · toDeckTop:8236 · putIntoBattle:8237 · battleStrongest:8239 · destroy:8257 · ignoreStayThisTurn:8268 · tap:8271 · untap:8278 · turnFaceDown:8285 · putSelfIntoBattle:8290 · warpSummon:8297 · shuffleDeck:8309 · graveToDeckBottom:8316 · keepOneEachToDeck:8339 · graveyardToDeck:8390 · refreshHandShields:8421 · selfUnder:8452 · underOrShieldPile:8465 · revealTopUseOr:8513 · peekTopUse:8530 · powerPerTop:8565 · revealTopCard:8572 · playRevealed:8634 · soulRaid:8658 · removeOwnSeals:8660 · equipEvolveLink:8662 · awakenLink:8665 · shieldGamble:8668 · playFromHandFree:8688

### execMove
abyss:8861 · battle:8870 · under:8890 · deckTop:8893 · deckBottom:8905 · shieldTop:8907

### emit
CARD_DRAWN:9935 · CREATURE_SUMMONED:9941 · CREATURE_DESTROYED:10035 · CARD_MOVED:10086 · CREATURE_LEFT:10126 · ATTACK_DECLARED:10138 · CREATURE_TAPPED:10169 · SHIELD_LEFT:10184 · UNDER_LEFT:10199 · CARD_TARGETED:10206 · BLOCKED:10213 · BATTLE_WON:10222 · TURN_STARTED:10240 · TURN_ENDED:10243 · BROKE_SHIELDS:10246 · SHIELD_BROKEN:10254 · SHIELD_ADDED:10259 · CARD_DISCARDED:10266 · CARD_PLAYED:10293 · SPELL_CAST:10303

