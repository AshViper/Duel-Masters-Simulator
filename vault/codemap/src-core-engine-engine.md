---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/engine/engine.ts（10936行）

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
- L10931 **export** fn `cancelableSource`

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
- L3157 `hasShieldTrigger`
- L3163 `execShieldTrigger`
- L3223 `spellTriggerGranted`
- L3230 `chosenCount`
- L3237 `conditionalTrigger`
- L3246 `execAttackSwap`
- L3330 `carryAttackCount`
- L3339 `stackFromBattle`
- L3370 `execCommandUnseal`
- L3427 `finalField`
- L3433 `sealsLocked`
- L3442 `sealCard`
- L3461 `afterSealRemoved`
- L3489 `crossGear`
- L3496 `godLinkHeads`
- L3515 `linkGod`
- L3526 `checkForcedAttack`
- L3532 `gearFromUnder`
- L3549 `godHead`
- L3553 `execLeave`
- L4078 `payCandidates`
- L4140 `discardingPlayer`
- L4146 `execEffect`
- L8605 `useFree`
- L8652 `playFree`
- L8688 `becomeTopCreature`
- L8707 `execMove`
- L8849 `popTop`
- L8872 `faceUpShields`
- L8878 `removeFromShield`
- L8896 `placeOnShield`
- L8919 `putUnder`
- L8947 `deckLookReplaced`
- L8954 `underPlaced`
- L8960 `fireHyperspatialTriggers`
- L8975 `setTapped`
- L8984 `moveTo`
- L8994 `putEvolutionFree`
- L9041 `evolveTask`
- L9045 `putIntoBattle`
- L9067 `lookAtTop`
- L9236 `awakenLink`
- L9280 `equipEvolveLink`
- L9316 `splitGodLink`
- L9328 `unlink`
- L9350 `removeOwnSeals`
- L9385 `soulRaid`
- L9418 `stacked`
- L9426 `withTargets`
- L9624 `abilityTasks`
- L9640 `fireElementEntered`
- L9650 `doublesLeave`
- L9657 `turnTriggers`
- L9667 `superTriggerLocked`
- L9671 `triggerFrom`
- L9742 `addSimultaneousSubject`
- L9754 `untapCreature`
- L9770 `graveWatchers`
- L9774 `awake`
- L9779 `triggerOthers`
- L9787 `whoMatches`
- L9792 `emit`
- L10182 `random`
- L10188 `shuffle`
- L10203 `topOfDeck`
- L10208 `draw`
- L10270 `deckToGrave`
- L10280 `shieldStays`
- L10284 `gachinkoWonBy`
- L10291 `tapPay`
- L10299 `moveCard`
- L10622 `deckLockedBy`
- L10627 `checkStateBased`
- L10692 `gameOver`
- L10718 `sendUnderToDeckBottom`
- L10733 `avertLossFromHand`
- L10756 `avertLossDestroySelf`
- L10811 `avertLossDestroyOwn`
- L10857 `avertLossUnder`
- L10873 `avertLoss`
- L10917 `name`
- L10925 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1395 · elseMana:1399 · costPick:1409 · turnSwitch:1431 · effect:1435 · denyTriggers:1472 · confirmOptional:1492 · castSpell:1512 · spellToGrave:1630 · enterBattle:1835 · leave:2228 · commandUnseal:2236 · attackSwap:2239 · attackSwapOrder:2242 · pickTrigger:2255 · stepTrigger:2258 · abilityEnd:2283 · kirifudash:2286 · attackEnd:2302 · linkRelease:2345 · hyperize:2363 · blockStep:2384 · attackResolve:2415 · directAttack:2444 · battle:2450 · battleWon:2696 · beforeBreak:2700 · breakShields:2712 · shieldTrigger:3134 · orderShieldTriggers:3137

### execLeave
stay:3697 · foeTopParity:3700 · discardSelf:3718 · effects:3721 · flipSource:3724 · foeBreaksShield:3730 · releaseCellToHyper:3734 · tapSource:3747 · tapSelf:3750 · underSource:3753 · millCheck:3756 · shedUnder:3768 · underToDeckBottom:3783 · gearBack:3793 · awakenSelf:3803 · unflip:3806 · shedTop:3820 · seal:3834 · escape:3843 · selfToMana:3853 · destroySelf:3856 · shieldToGrave:3859 · forbiddenCores:3874 · detachGear:3884 · faceUpShieldDown:3889 · faceUpShieldToGrave:3900 · avertCost:3918 · payCards:3951 · destroyOther:3990

### execEffect
draw:4156 · addManaFromDeck:4189 · addShieldFromDeck:4191 · choose:4199 · nextSummonDiscount:4204 · sealSelf:4215 · sealToDeckBottom:4218 · useTopIfNamed:4225 · eachChosen:4240 · openPack:4247 · swapShieldsDeck:4278 · castleToHand:4295 · enterOnCards:4310 · grSideways:4325 · grTopToMana:4332 · drawPerManaCivThenBottom:4339 · drawExtra:4347 · peekTopPlay:4350 · manaThenReveal:4362 · gStrikeUsed:4379 · kingCombine:4382 · gachinkoPlay:4394 · twinSpellsThenEnter:4416 · swapElementMana:4438 · markUsed:4465 · deckTopTo:4470 · revealUntilSameCost:4544 · discardRandom:4566 · discardSwap:4610 · faceDownShieldCards:4636 · topTwoAsShield:4646 · fightEach:4661 · offerTrigger:4672 · payTopCard:4675 · paidSummon:4707 · searchEvolveOntoSource:4762 · revealTopMulticolor:4782 · kingSpellDone:4789 · destroyDuplicates:4793 · seal:4811 · repeatSummonTriggers:4815 · parityLock:4822 · stackTwo:4832 · linkGods:4854 · lockSpellCost:4878 · gachinkoRepeat:4888 · revealDistinctTypes:4922 · markUsed:4943 · lockSpellCiv:4946 · graveAuraByDestroyedCost:4963 · grTopToBottom:4980 · untapFormerUnder:4992 · underRandomToGrave:4996 · discardUnder:5010 · optional:5076 · opponentMay:5086 · sBack:5090 · ifChosen:5101 · repeat:5106 · chooseDest:5146 · revealTopAll:5166 · revealUntil:5193 · revealPairByDiscard:5257 · returnThisSpell:5267 · soulRelease:5270 · winIfLastUnder:5288 · extraTurnPerTop:5296 · moveUnderMany:5303 · revealTopLure:5339 · markCreature:5367 · swapShieldDeckTop:5371 · splitPiles:5398 · raceTopThree:5422 · tuckUnder:5452 · flipAll:5469 · flipChosenPsychic:5480 · lockCostOfChosen:5495 · hyperPerChosenCost:5506 · equipChosenWeapon:5511 · attachGear:5536 · buzzRenda:5566 · upToTimes:5606 · magibomber:5616 · attachSelfToAttacker:5650 · lookAttachAura:5655 · grPerOtherAura:5691 · moveAura:5700 · grPerExcess:5707 · recastSelf:5712 · kirikoSpells:5725 · jojoMax:5765 · magiFight:5773 · auraFromGrave:5779 · blockedFoeDown:5785 · revealUntilDestroySmaller:5790 · tapManaQuake:5801 · revealFoePickBury:5825 · budgetPutFromManaGrave:5840 · revealAllRacePutOne:5864 · holdInHyperspatial:5889 · returnHeld:5894 · equipFromHyper:5902 · chooseRace:5928 · revealSpellsUnderSelf:5950 · castSpellUnderSelf:5962 · sabakiZ:5980 · tamaseedsBecomeCreatures:5986 · zeronLink:5989 · zeronBirth:5998 · zeroFoePower:6012 · civBury:6015 · buryOrdered:6040 · voidChoice:6055 · voidPut:6091 · crossSelf:6104 · mustAttackDestroy:6106 · underShield:6113 · crossToEvent:6131 · recross:6135 · yobinionFor:6150 · evolveOntoSelf:6161 · launcherE:6188 · returnBattlers:6219 · stripAllUnder:6225 · shuffleShields:6235 · returnUnderOfChosen:6247 · deckUnderChosen:6257 · thrillingThree:6270 · lockAllBut:6278 · manual:6296 · extraTurn:6308 · foeTopCost:6315 · addCivTurn:6324 · addRaceTurn:6328 · ifTopAll:6339 · flipAnyOwn:6346 · chosenOnTop:6357 · skipRestOfTurn:6362 · ownerTopOrBottom:6371 · chooseName:6384 · useOnce:6404 · zoneGate:6409 · dSwitchFlip:6411 · janken:6417 · evolvePerOwn:6456 · drawByIllustrator:6473 · putPerOwnCost:6487 · winGame:6496 · breakShields:6500 · selfAction:6503 · turnStatic:6567 · unlinkGod:6596 · playFree:6615 · cancelAttack:6634 · flipSelf:6644 · destroyTopCard:6668 · skipBattle:6686 · swapHandMana:6689 · redrawHand:6701 · splitFate:6711 · castSelfTwin:6742 · castOwnTwin:6747 · atNextTurnStart:6766 · atTurnEnd:6767 · useAbilityOf:6771 · godLink:6816 · godUnlink:6831 · swapGraveMana:6842 · shieldForce:6851 · dynamo:6867 · shieldPlus:6878 · handPlay:6920 · revealTopUse:6956 · ninjaChange:7046 · payMana:7066 · nextUseDiscount:7078 · reorderGr:7081 · peekTopVivid:7094 · auraFromMana:7112 · gatherAuras:7126 · moveAuraToOtherGr:7127 · destroyHostAfterBlock:7147 · revealDistinctRaces:7156 · chooseUntap:7176 · countOlUse:7189 · grSummon:7197 · afterAttack:7208 · unlockHyper:7216 · drawWhenDestroyed:7221 · protectBelowChosen:7225 · ownerChoose:7232 · deckSpellDuel:7244 · stealSpells:7273 · noUntapWhileSource:7295 · pickEachCivFromGrave:7300 · revealMatching:7320 · doubleNextEnterTrigger:7345 · borrowAbilities:7348 · bottomThenEvolveSelf:7356 · skipNextUntap:7366 · shuffleElement:7373 · chooseNumber:7386 · numberFromChosen:7396 · lookAtHand:7401 · tapOrUntap:7406 · millFoeUntilCreature:7424 · civPick:7446 · echoFoeHand:7481 · popcorn:7511 · duelistLink:7536 · foeManaZero:7564 · breakAllButChosen:7567 · markLeaveIfAttacked:7573 · openToAttack:7576 · lockPair:7579 · bottomAndRevive:7586 · revealPerHit:7603 · holdTappedBySource:7610 · unblockedDynamoBreak:7613 · revealSpellToCast:7617 · foePicksMyHand:7634 · deckSameNameForChosen:7646 · colorlessExtraBreak:7651 · revealPick:7658 · handUnderCreature:7688 · formerAurasToHand:7702 · grPickSummon:7705 · formerUnderToHand:7724 · foeBuryFaceUp:7728 · putDragheartCreature:7747 · announce:7763 · loseGame:7766 · putSelfFromHand:7769 · fight:7772 · fightPair:7781 · gachinko:7818 · flipShieldFace:7847 · destroyAttackTarget:7853 · uncrossAll:7858 · millDestroyCheaper:7862 · crossFormerGears:7871 · askDiscardShield:7878 · swapBlocker:7887 · gearAndHost:7895 · forceBlock:7905 · conditional:7914 · chooseOne:7919 · lookAtTop:7953 · pickAttackTarget:7956 · redirectAttack:7972 · putSelfOnto:7987 · becomeChosen:8000 · lockAttackUpToChosenCost:8009 · enterFromGrave:8016 · castManaTwins:8019 · mekuraidDone:8055 · powerMod:8061 · grantKeyword:8084 · move:8110 · foeTappedToPile:8116 · millUntil:8122 · ownerSacrifice:8132 · bounce:8137 · toHand:8138 · shieldToHand:8139 · graveyardToHand:8140 · toMana:8141 · toGraveyard:8142 · toShield:8143 · toDeckBottom:8144 · toDeckTop:8145 · putIntoBattle:8146 · destroy:8148 · ignoreStayThisTurn:8159 · tap:8162 · untap:8169 · turnFaceDown:8176 · putSelfIntoBattle:8181 · warpSummon:8188 · shuffleDeck:8200 · graveToDeckBottom:8207 · keepOneEachToDeck:8230 · graveyardToDeck:8281 · refreshHandShields:8312 · selfUnder:8343 · underOrShieldPile:8356 · revealTopUseOr:8404 · peekTopUse:8421 · powerPerTop:8456 · revealTopCard:8463 · playRevealed:8525 · soulRaid:8549 · removeOwnSeals:8551 · equipEvolveLink:8553 · awakenLink:8556 · shieldGamble:8559 · playFromHandFree:8579

### execMove
abyss:8752 · battle:8761 · under:8781 · deckTop:8784 · deckBottom:8796 · shieldTop:8798

### emit
CARD_DRAWN:9798 · CREATURE_SUMMONED:9804 · CREATURE_DESTROYED:9898 · CARD_MOVED:9949 · CREATURE_LEFT:9989 · ATTACK_DECLARED:10001 · CREATURE_TAPPED:10032 · SHIELD_LEFT:10047 · UNDER_LEFT:10062 · CARD_TARGETED:10069 · BLOCKED:10076 · BATTLE_WON:10085 · TURN_STARTED:10102 · TURN_ENDED:10105 · BROKE_SHIELDS:10108 · SHIELD_BROKEN:10116 · SHIELD_ADDED:10121 · CARD_DISCARDED:10128 · CARD_PLAYED:10155 · SPELL_CAST:10165

