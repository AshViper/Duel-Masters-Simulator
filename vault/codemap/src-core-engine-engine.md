---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10902行）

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
- L10897 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L781 `chargeMana`
- L794 `auraAttached`
- L804 `playCard`
- L919 `picksOwnShields`
- L925 `playAlt`
- L945 `payAlt`
- L1035 `battleBonus`
- L1054 `attack`
- L1092 `respond`
- L1115 `run`
- L1151 `insertFront`
- L1155 `flushTriggers`
- L1176 `faceDownUntapped`
- L1180 `offerHandTriggers`
- L1237 `pickManaToUntap`
- L1253 `gateCandidates`
- L1260 `gateReady`
- L1270 `fireZoneGates`
- L1286 `execZoneGate`
- L1329 `addTrigger`
- L1334 `execPickTrigger`
- L1360 `takeResponse`
- L1367 `holdDiscard`
- L1380 `noteUse`
- L1385 `effectTasks`
- L1390 `exec`
- L3151 `hasShieldTrigger`
- L3157 `execShieldTrigger`
- L3217 `spellTriggerGranted`
- L3224 `chosenCount`
- L3231 `conditionalTrigger`
- L3240 `execAttackSwap`
- L3324 `carryAttackCount`
- L3333 `stackFromBattle`
- L3364 `execCommandUnseal`
- L3421 `finalField`
- L3427 `sealsLocked`
- L3436 `sealCard`
- L3455 `afterSealRemoved`
- L3483 `crossGear`
- L3490 `godLinkHeads`
- L3509 `linkGod`
- L3520 `checkForcedAttack`
- L3526 `gearFromUnder`
- L3543 `godHead`
- L3547 `execLeave`
- L4072 `payCandidates`
- L4134 `discardingPlayer`
- L4140 `execEffect`
- L8591 `useFree`
- L8638 `playFree`
- L8674 `becomeTopCreature`
- L8693 `execMove`
- L8835 `popTop`
- L8858 `faceUpShields`
- L8864 `removeFromShield`
- L8882 `placeOnShield`
- L8905 `putUnder`
- L8933 `deckLookReplaced`
- L8940 `underPlaced`
- L8946 `fireHyperspatialTriggers`
- L8961 `setTapped`
- L8970 `moveTo`
- L8980 `putEvolutionFree`
- L9027 `evolveTask`
- L9031 `putIntoBattle`
- L9053 `lookAtTop`
- L9221 `awakenLink`
- L9265 `equipEvolveLink`
- L9301 `splitGodLink`
- L9313 `unlink`
- L9335 `removeOwnSeals`
- L9370 `soulRaid`
- L9403 `stacked`
- L9411 `withTargets`
- L9609 `abilityTasks`
- L9625 `fireElementEntered`
- L9635 `doublesLeave`
- L9642 `turnTriggers`
- L9652 `superTriggerLocked`
- L9656 `triggerFrom`
- L9727 `addSimultaneousSubject`
- L9739 `untapCreature`
- L9755 `graveWatchers`
- L9759 `awake`
- L9764 `triggerOthers`
- L9772 `whoMatches`
- L9777 `emit`
- L10167 `random`
- L10173 `shuffle`
- L10188 `topOfDeck`
- L10193 `draw`
- L10255 `deckToGrave`
- L10265 `shieldStays`
- L10269 `moveCard`
- L10588 `deckLockedBy`
- L10593 `checkStateBased`
- L10658 `gameOver`
- L10684 `sendUnderToDeckBottom`
- L10699 `avertLossFromHand`
- L10722 `avertLossDestroySelf`
- L10777 `avertLossDestroyOwn`
- L10823 `avertLossUnder`
- L10839 `avertLoss`
- L10883 `name`
- L10891 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1393 · elseMana:1397 · costPick:1407 · turnSwitch:1429 · effect:1433 · denyTriggers:1470 · confirmOptional:1490 · castSpell:1510 · spellToGrave:1628 · enterBattle:1833 · leave:2226 · commandUnseal:2234 · attackSwap:2237 · attackSwapOrder:2240 · pickTrigger:2253 · stepTrigger:2256 · abilityEnd:2281 · kirifudash:2284 · attackEnd:2300 · linkRelease:2343 · hyperize:2361 · blockStep:2382 · attackResolve:2413 · directAttack:2442 · battle:2448 · battleWon:2694 · beforeBreak:2698 · breakShields:2710 · shieldTrigger:3128 · orderShieldTriggers:3131

### execLeave
stay:3691 · foeTopParity:3694 · discardSelf:3712 · effects:3715 · flipSource:3718 · foeBreaksShield:3724 · releaseCellToHyper:3728 · tapSource:3741 · tapSelf:3744 · underSource:3747 · millCheck:3750 · shedUnder:3762 · underToDeckBottom:3777 · gearBack:3787 · awakenSelf:3797 · unflip:3800 · shedTop:3814 · seal:3828 · escape:3837 · selfToMana:3847 · destroySelf:3850 · shieldToGrave:3853 · forbiddenCores:3868 · detachGear:3878 · faceUpShieldDown:3883 · faceUpShieldToGrave:3894 · avertCost:3912 · payCards:3945 · destroyOther:3984

### execEffect
draw:4150 · addManaFromDeck:4183 · addShieldFromDeck:4185 · choose:4193 · nextSummonDiscount:4198 · sealSelf:4209 · sealToDeckBottom:4212 · useTopIfNamed:4219 · eachChosen:4234 · openPack:4241 · swapShieldsDeck:4272 · castleToHand:4289 · enterOnCards:4304 · grSideways:4319 · grTopToMana:4326 · drawPerManaCivThenBottom:4333 · drawExtra:4341 · peekTopPlay:4344 · manaThenReveal:4356 · gStrikeUsed:4373 · kingCombine:4376 · gachinkoPlay:4388 · twinSpellsThenEnter:4410 · swapElementMana:4432 · markUsed:4459 · deckTopTo:4464 · revealUntilSameCost:4538 · discardRandom:4560 · discardSwap:4604 · faceDownShieldCards:4630 · topTwoAsShield:4640 · fightEach:4655 · offerTrigger:4666 · payTopCard:4669 · paidSummon:4701 · searchEvolveOntoSource:4756 · revealTopMulticolor:4776 · kingSpellDone:4783 · destroyDuplicates:4787 · seal:4805 · repeatSummonTriggers:4809 · parityLock:4816 · stackTwo:4826 · linkGods:4848 · lockSpellCost:4872 · gachinkoRepeat:4882 · revealDistinctTypes:4915 · markUsed:4936 · lockSpellCiv:4939 · graveAuraByDestroyedCost:4956 · grTopToBottom:4973 · untapFormerUnder:4985 · underRandomToGrave:4989 · discardUnder:5003 · optional:5069 · opponentMay:5079 · sBack:5083 · ifChosen:5094 · repeat:5099 · chooseDest:5137 · revealTopAll:5157 · revealUntil:5184 · revealPairByDiscard:5248 · returnThisSpell:5258 · soulRelease:5261 · winIfLastUnder:5279 · extraTurnPerTop:5287 · moveUnderMany:5294 · revealTopLure:5330 · markCreature:5358 · swapShieldDeckTop:5362 · splitPiles:5389 · raceTopThree:5413 · tuckUnder:5443 · flipAll:5460 · flipChosenPsychic:5471 · lockCostOfChosen:5486 · hyperPerChosenCost:5497 · equipChosenWeapon:5502 · attachGear:5527 · buzzRenda:5557 · upToTimes:5597 · magibomber:5607 · attachSelfToAttacker:5641 · lookAttachAura:5646 · grPerOtherAura:5682 · moveAura:5691 · grPerExcess:5698 · recastSelf:5703 · kirikoSpells:5716 · jojoMax:5756 · magiFight:5764 · auraFromGrave:5770 · blockedFoeDown:5776 · revealUntilDestroySmaller:5781 · tapManaQuake:5792 · revealFoePickBury:5816 · budgetPutFromManaGrave:5831 · revealAllRacePutOne:5855 · holdInHyperspatial:5880 · returnHeld:5885 · equipFromHyper:5893 · chooseRace:5919 · revealSpellsUnderSelf:5941 · castSpellUnderSelf:5953 · sabakiZ:5971 · tamaseedsBecomeCreatures:5977 · zeronLink:5980 · zeronBirth:5989 · zeroFoePower:6003 · civBury:6006 · buryOrdered:6031 · voidChoice:6046 · voidPut:6082 · crossSelf:6095 · mustAttackDestroy:6097 · underShield:6104 · crossToEvent:6122 · recross:6126 · yobinionFor:6141 · evolveOntoSelf:6152 · launcherE:6179 · returnBattlers:6210 · stripAllUnder:6216 · shuffleShields:6226 · returnUnderOfChosen:6238 · deckUnderChosen:6248 · thrillingThree:6261 · lockAllBut:6269 · manual:6287 · extraTurn:6299 · foeTopCost:6306 · addRaceTurn:6315 · ifTopAll:6326 · flipAnyOwn:6333 · chosenOnTop:6344 · skipRestOfTurn:6349 · ownerTopOrBottom:6358 · chooseName:6371 · useOnce:6391 · zoneGate:6396 · dSwitchFlip:6398 · janken:6404 · evolvePerOwn:6443 · drawByIllustrator:6460 · putPerOwnCost:6474 · winGame:6483 · breakShields:6487 · selfAction:6490 · turnStatic:6554 · unlinkGod:6583 · playFree:6602 · cancelAttack:6621 · flipSelf:6631 · destroyTopCard:6655 · skipBattle:6673 · swapHandMana:6676 · redrawHand:6688 · splitFate:6698 · castSelfTwin:6729 · castOwnTwin:6734 · atNextTurnStart:6753 · atTurnEnd:6754 · useAbilityOf:6758 · godLink:6803 · godUnlink:6818 · swapGraveMana:6829 · shieldForce:6838 · dynamo:6854 · shieldPlus:6865 · handPlay:6907 · revealTopUse:6943 · ninjaChange:7033 · payMana:7053 · nextUseDiscount:7065 · reorderGr:7068 · peekTopVivid:7081 · auraFromMana:7099 · gatherAuras:7113 · moveAuraToOtherGr:7114 · destroyHostAfterBlock:7134 · revealDistinctRaces:7143 · chooseUntap:7163 · countOlUse:7176 · grSummon:7184 · afterAttack:7195 · unlockHyper:7203 · drawWhenDestroyed:7208 · protectBelowChosen:7212 · ownerChoose:7219 · deckSpellDuel:7231 · stealSpells:7260 · noUntapWhileSource:7282 · pickEachCivFromGrave:7287 · revealMatching:7307 · doubleNextEnterTrigger:7332 · borrowAbilities:7335 · bottomThenEvolveSelf:7343 · skipNextUntap:7353 · shuffleElement:7360 · chooseNumber:7373 · numberFromChosen:7383 · lookAtHand:7388 · tapOrUntap:7393 · millFoeUntilCreature:7411 · civPick:7433 · echoFoeHand:7468 · popcorn:7498 · duelistLink:7523 · foeManaZero:7551 · breakAllButChosen:7554 · markLeaveIfAttacked:7560 · openToAttack:7563 · lockPair:7566 · bottomAndRevive:7573 · revealPerHit:7590 · holdTappedBySource:7597 · unblockedDynamoBreak:7600 · revealSpellToCast:7604 · foePicksMyHand:7621 · deckSameNameForChosen:7633 · colorlessExtraBreak:7638 · revealPick:7645 · handUnderCreature:7675 · formerAurasToHand:7689 · grPickSummon:7692 · formerUnderToHand:7711 · foeBuryFaceUp:7715 · putDragheartCreature:7734 · announce:7750 · loseGame:7753 · putSelfFromHand:7756 · fight:7759 · fightPair:7768 · gachinko:7805 · flipShieldFace:7833 · destroyAttackTarget:7839 · uncrossAll:7844 · millDestroyCheaper:7848 · crossFormerGears:7857 · askDiscardShield:7864 · swapBlocker:7873 · gearAndHost:7881 · forceBlock:7891 · conditional:7900 · chooseOne:7905 · lookAtTop:7939 · pickAttackTarget:7942 · redirectAttack:7958 · putSelfOnto:7973 · becomeChosen:7986 · lockAttackUpToChosenCost:7995 · enterFromGrave:8002 · castManaTwins:8005 · mekuraidDone:8041 · powerMod:8047 · grantKeyword:8070 · move:8096 · foeTappedToPile:8102 · millUntil:8108 · ownerSacrifice:8118 · bounce:8123 · toHand:8124 · shieldToHand:8125 · graveyardToHand:8126 · toMana:8127 · toGraveyard:8128 · toShield:8129 · toDeckBottom:8130 · toDeckTop:8131 · putIntoBattle:8132 · destroy:8134 · ignoreStayThisTurn:8145 · tap:8148 · untap:8155 · turnFaceDown:8162 · putSelfIntoBattle:8167 · warpSummon:8174 · shuffleDeck:8186 · graveToDeckBottom:8193 · keepOneEachToDeck:8216 · graveyardToDeck:8267 · refreshHandShields:8298 · selfUnder:8329 · underOrShieldPile:8342 · revealTopUseOr:8390 · peekTopUse:8407 · powerPerTop:8442 · revealTopCard:8449 · playRevealed:8511 · soulRaid:8535 · removeOwnSeals:8537 · equipEvolveLink:8539 · awakenLink:8542 · shieldGamble:8545 · playFromHandFree:8565

### execMove
abyss:8738 · battle:8747 · under:8767 · deckTop:8770 · deckBottom:8782 · shieldTop:8784

### emit
CARD_DRAWN:9783 · CREATURE_SUMMONED:9789 · CREATURE_DESTROYED:9883 · CARD_MOVED:9934 · CREATURE_LEFT:9974 · ATTACK_DECLARED:9986 · CREATURE_TAPPED:10017 · SHIELD_LEFT:10032 · UNDER_LEFT:10047 · CARD_TARGETED:10054 · BLOCKED:10061 · BATTLE_WON:10070 · TURN_STARTED:10087 · TURN_ENDED:10090 · BROKE_SHIELDS:10093 · SHIELD_BROKEN:10101 · SHIELD_ADDED:10106 · CARD_DISCARDED:10113 · CARD_PLAYED:10140 · SPELL_CAST:10150

