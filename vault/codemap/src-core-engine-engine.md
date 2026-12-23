---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10665行）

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
- L10660 **export** fn `cancelableSource`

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
- L915 `picksOwnShields`
- L921 `playAlt`
- L941 `payAlt`
- L1031 `battleBonus`
- L1050 `attack`
- L1088 `respond`
- L1111 `run`
- L1147 `insertFront`
- L1151 `flushTriggers`
- L1172 `faceDownUntapped`
- L1176 `offerHandTriggers`
- L1233 `pickManaToUntap`
- L1249 `gateCandidates`
- L1256 `gateReady`
- L1266 `fireZoneGates`
- L1282 `execZoneGate`
- L1325 `addTrigger`
- L1330 `execPickTrigger`
- L1356 `takeResponse`
- L1363 `holdDiscard`
- L1376 `noteUse`
- L1381 `effectTasks`
- L1386 `exec`
- L3039 `hasShieldTrigger`
- L3045 `execShieldTrigger`
- L3105 `spellTriggerGranted`
- L3112 `chosenCount`
- L3119 `conditionalTrigger`
- L3128 `execAttackSwap`
- L3212 `carryAttackCount`
- L3221 `stackFromBattle`
- L3252 `execCommandUnseal`
- L3309 `finalField`
- L3315 `sealsLocked`
- L3324 `sealCard`
- L3343 `afterSealRemoved`
- L3371 `crossGear`
- L3378 `godLinkHeads`
- L3395 `linkGod`
- L3406 `checkForcedAttack`
- L3412 `gearFromUnder`
- L3429 `godHead`
- L3433 `execLeave`
- L3953 `payCandidates`
- L4013 `discardingPlayer`
- L4019 `execEffect`
- L8374 `useFree`
- L8421 `playFree`
- L8457 `becomeTopCreature`
- L8476 `execMove`
- L8618 `popTop`
- L8641 `faceUpShields`
- L8647 `removeFromShield`
- L8665 `placeOnShield`
- L8688 `putUnder`
- L8716 `deckLookReplaced`
- L8723 `underPlaced`
- L8729 `fireHyperspatialTriggers`
- L8744 `setTapped`
- L8753 `moveTo`
- L8763 `putEvolutionFree`
- L8810 `evolveTask`
- L8814 `putIntoBattle`
- L8836 `lookAtTop`
- L9004 `awakenLink`
- L9048 `equipEvolveLink`
- L9083 `unlink`
- L9105 `removeOwnSeals`
- L9140 `soulRaid`
- L9173 `stacked`
- L9181 `withTargets`
- L9378 `abilityTasks`
- L9394 `fireElementEntered`
- L9404 `doublesLeave`
- L9411 `turnTriggers`
- L9421 `superTriggerLocked`
- L9425 `triggerFrom`
- L9495 `addSimultaneousSubject`
- L9507 `untapCreature`
- L9523 `graveWatchers`
- L9527 `awake`
- L9532 `triggerOthers`
- L9540 `whoMatches`
- L9545 `emit`
- L9936 `random`
- L9942 `shuffle`
- L9957 `topOfDeck`
- L9962 `draw`
- L10024 `deckToGrave`
- L10034 `shieldStays`
- L10038 `moveCard`
- L10351 `deckLockedBy`
- L10356 `checkStateBased`
- L10421 `gameOver`
- L10447 `sendUnderToDeckBottom`
- L10462 `avertLossFromHand`
- L10485 `avertLossDestroySelf`
- L10540 `avertLossDestroyOwn`
- L10586 `avertLossUnder`
- L10602 `avertLoss`
- L10646 `name`
- L10654 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:388 · CROSS:390 · HYPERIZE:403 · CANCEL_EFFECT:412 · CONCEDE:422 · MANUAL_MOVE:425 · MANUAL_TAP:436 · MANUAL_DRAW:441 · MANUAL_SHUFFLE:446 · MANUAL_POWER:451 · MANUAL_LOG:456 · NEXT_PHASE:466 · END_TURN:469 · CHARGE_MANA:472 · PLAY_CARD:474 · ATTACK:477 · TAP_ABILITY:479

### runPhase
start:577 · draw:664 · end:674

### exec
phase:1389 · elseMana:1393 · costPick:1403 · turnSwitch:1425 · effect:1429 · denyTriggers:1466 · confirmOptional:1486 · castSpell:1506 · spellToGrave:1624 · enterBattle:1816 · leave:2192 · commandUnseal:2200 · attackSwap:2203 · attackSwapOrder:2206 · pickTrigger:2219 · stepTrigger:2222 · abilityEnd:2247 · kirifudash:2250 · attackEnd:2266 · linkRelease:2309 · hyperize:2327 · blockStep:2348 · attackResolve:2379 · directAttack:2408 · battle:2414 · battleWon:2639 · beforeBreak:2643 · breakShields:2651 · shieldTrigger:3016 · orderShieldTriggers:3019

### execLeave
stay:3577 · foeTopParity:3580 · discardSelf:3598 · effects:3601 · flipSource:3604 · foeBreaksShield:3610 · releaseCellToHyper:3614 · tapSource:3627 · tapSelf:3630 · underSource:3633 · millCheck:3636 · shedUnder:3648 · underToDeckBottom:3663 · gearBack:3673 · awakenSelf:3683 · unflip:3686 · shedTop:3700 · seal:3714 · escape:3723 · selfToMana:3733 · destroySelf:3736 · shieldToGrave:3739 · forbiddenCores:3754 · detachGear:3764 · faceUpShieldDown:3769 · faceUpShieldToGrave:3780 · avertCost:3798 · payCards:3831 · destroyOther:3870

### execEffect
draw:4029 · addManaFromDeck:4062 · addShieldFromDeck:4064 · choose:4072 · nextSummonDiscount:4077 · sealSelf:4088 · sealToDeckBottom:4091 · useTopIfNamed:4098 · eachChosen:4113 · openPack:4120 · swapShieldsDeck:4151 · castleToHand:4168 · enterOnCards:4183 · grSideways:4198 · grTopToMana:4205 · drawPerManaCivThenBottom:4212 · drawExtra:4220 · peekTopPlay:4223 · manaThenReveal:4235 · gStrikeUsed:4252 · kingCombine:4255 · gachinkoPlay:4267 · twinSpellsThenEnter:4289 · swapElementMana:4311 · markUsed:4338 · deckTopTo:4343 · revealUntilSameCost:4416 · discardRandom:4438 · discardSwap:4477 · faceDownShieldCards:4503 · topTwoAsShield:4513 · fightEach:4528 · payTopCard:4539 · paidSummon:4570 · searchEvolveOntoSource:4625 · revealTopMulticolor:4645 · kingSpellDone:4652 · destroyDuplicates:4656 · seal:4674 · repeatSummonTriggers:4678 · parityLock:4685 · stackTwo:4695 · linkGods:4717 · lockSpellCost:4741 · gachinkoRepeat:4751 · revealDistinctTypes:4783 · markUsed:4804 · lockSpellCiv:4807 · graveAuraByDestroyedCost:4824 · grTopToBottom:4841 · untapFormerUnder:4853 · underRandomToGrave:4857 · discardUnder:4871 · optional:4937 · opponentMay:4947 · sBack:4951 · ifChosen:4962 · repeat:4967 · chooseDest:5002 · revealTopAll:5022 · revealUntil:5049 · revealPairByDiscard:5112 · returnThisSpell:5122 · soulRelease:5125 · winIfLastUnder:5143 · extraTurnPerTop:5151 · moveUnderMany:5158 · revealTopLure:5194 · markCreature:5222 · swapShieldDeckTop:5226 · splitPiles:5253 · raceTopThree:5277 · tuckUnder:5307 · flipAll:5324 · flipChosenPsychic:5335 · lockCostOfChosen:5350 · hyperPerChosenCost:5361 · equipChosenWeapon:5366 · attachGear:5391 · buzzRenda:5421 · upToTimes:5461 · magibomber:5471 · attachSelfToAttacker:5505 · lookAttachAura:5510 · grPerOtherAura:5546 · moveAura:5555 · grPerExcess:5562 · recastSelf:5567 · kirikoSpells:5580 · jojoMax:5620 · magiFight:5628 · auraFromGrave:5634 · blockedFoeDown:5640 · revealUntilDestroySmaller:5645 · tapManaQuake:5656 · revealFoePickBury:5680 · budgetPutFromManaGrave:5695 · revealAllRacePutOne:5719 · holdInHyperspatial:5744 · returnHeld:5749 · equipFromHyper:5757 · chooseRace:5783 · revealSpellsUnderSelf:5805 · castSpellUnderSelf:5817 · sabakiZ:5835 · tamaseedsBecomeCreatures:5841 · zeronLink:5844 · zeronBirth:5853 · zeroFoePower:5867 · civBury:5870 · buryOrdered:5895 · voidChoice:5910 · voidPut:5946 · crossSelf:5959 · mustAttackDestroy:5961 · underShield:5968 · crossToEvent:5986 · recross:5990 · yobinionFor:6005 · evolveOntoSelf:6016 · launcherE:6043 · thrillingThree:6074 · lockAllBut:6082 · manual:6100 · extraTurn:6112 · foeTopCost:6119 · addRaceTurn:6128 · ifTopAll:6139 · flipAnyOwn:6146 · chosenOnTop:6157 · skipRestOfTurn:6162 · ownerTopOrBottom:6171 · chooseName:6184 · useOnce:6204 · zoneGate:6209 · dSwitchFlip:6211 · janken:6217 · evolvePerOwn:6256 · drawByIllustrator:6273 · putPerOwnCost:6287 · winGame:6296 · breakShields:6300 · selfAction:6303 · turnStatic:6367 · playFree:6396 · cancelAttack:6413 · flipSelf:6423 · destroyTopCard:6447 · skipBattle:6465 · swapHandMana:6468 · redrawHand:6480 · splitFate:6490 · castSelfTwin:6521 · castOwnTwin:6526 · atNextTurnStart:6545 · atTurnEnd:6546 · useAbilityOf:6550 · godLink:6595 · godUnlink:6610 · swapGraveMana:6628 · shieldForce:6637 · dynamo:6653 · shieldPlus:6664 · handPlay:6706 · revealTopUse:6742 · ninjaChange:6832 · payMana:6852 · nextUseDiscount:6864 · reorderGr:6867 · peekTopVivid:6880 · auraFromMana:6898 · gatherAuras:6912 · moveAuraToOtherGr:6913 · destroyHostAfterBlock:6933 · revealDistinctRaces:6942 · chooseUntap:6962 · countOlUse:6975 · grSummon:6983 · afterAttack:6994 · unlockHyper:7002 · drawWhenDestroyed:7007 · protectBelowChosen:7011 · ownerChoose:7018 · deckSpellDuel:7030 · stealSpells:7059 · noUntapWhileSource:7081 · pickEachCivFromGrave:7086 · revealMatching:7106 · doubleNextEnterTrigger:7129 · borrowAbilities:7132 · bottomThenEvolveSelf:7140 · skipNextUntap:7150 · shuffleElement:7157 · chooseNumber:7170 · numberFromChosen:7180 · lookAtHand:7185 · tapOrUntap:7190 · millFoeUntilCreature:7208 · civPick:7230 · echoFoeHand:7265 · popcorn:7295 · duelistLink:7320 · foeManaZero:7348 · breakAllButChosen:7351 · markLeaveIfAttacked:7357 · openToAttack:7360 · lockPair:7363 · bottomAndRevive:7370 · revealPerHit:7387 · holdTappedBySource:7394 · unblockedDynamoBreak:7397 · revealSpellToCast:7401 · foePicksMyHand:7418 · deckSameNameForChosen:7430 · colorlessExtraBreak:7435 · revealPick:7442 · handUnderCreature:7472 · formerAurasToHand:7486 · grPickSummon:7489 · formerUnderToHand:7508 · foeBuryFaceUp:7512 · putDragheartCreature:7531 · announce:7547 · loseGame:7550 · putSelfFromHand:7553 · fight:7556 · fightPair:7565 · gachinko:7602 · flipShieldFace:7630 · destroyAttackTarget:7636 · uncrossAll:7641 · millDestroyCheaper:7645 · crossFormerGears:7654 · askDiscardShield:7661 · swapBlocker:7670 · gearAndHost:7678 · forceBlock:7688 · conditional:7697 · chooseOne:7702 · lookAtTop:7736 · pickAttackTarget:7739 · redirectAttack:7755 · putSelfOnto:7770 · becomeChosen:7783 · lockAttackUpToChosenCost:7792 · enterFromGrave:7799 · castManaTwins:7802 · mekuraidDone:7838 · powerMod:7844 · grantKeyword:7867 · move:7893 · foeTappedToPile:7899 · millUntil:7905 · ownerSacrifice:7915 · bounce:7920 · toHand:7921 · shieldToHand:7922 · graveyardToHand:7923 · toMana:7924 · toGraveyard:7925 · toShield:7926 · toDeckBottom:7927 · toDeckTop:7928 · putIntoBattle:7929 · destroy:7931 · ignoreStayThisTurn:7941 · tap:7944 · untap:7950 · turnFaceDown:7957 · putSelfIntoBattle:7962 · warpSummon:7969 · shuffleDeck:7981 · graveToDeckBottom:7988 · keepOneEachToDeck:8011 · graveyardToDeck:8062 · refreshHandShields:8093 · selfUnder:8124 · underOrShieldPile:8137 · revealTopUseOr:8185 · peekTopUse:8202 · revealTopCard:8237 · playRevealed:8294 · soulRaid:8318 · removeOwnSeals:8320 · equipEvolveLink:8322 · awakenLink:8325 · shieldGamble:8328 · playFromHandFree:8348

### execMove
abyss:8521 · battle:8530 · under:8550 · deckTop:8553 · deckBottom:8565 · shieldTop:8567

### emit
CARD_DRAWN:9551 · CREATURE_SUMMONED:9557 · CREATURE_DESTROYED:9651 · CARD_MOVED:9700 · CREATURE_LEFT:9739 · ATTACK_DECLARED:9751 · CREATURE_TAPPED:9782 · SHIELD_LEFT:9797 · UNDER_LEFT:9812 · CARD_TARGETED:9819 · BLOCKED:9826 · BATTLE_WON:9840 · TURN_STARTED:9856 · TURN_ENDED:9859 · BROKE_SHIELDS:9862 · SHIELD_BROKEN:9870 · SHIELD_ADDED:9875 · CARD_DISCARDED:9882 · CARD_PLAYED:9909 · SPELL_CAST:9919

