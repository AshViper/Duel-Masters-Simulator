---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9909行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L119 **export** interface `ApplyResult`
- L124 **export** fn `applyAction`
- L128 fn `applyOne`
- L143 **export** class `IllegalAction`
- L145 interface `Response`
- L213 **export** fn `describeTrigger`
- L223 **export** interface `PendingEffectItem`
- L235 **export** fn `pendingEffectList`
- L261 fn `civAssignable`
- L278 fn `bindSubjectFilters`
- L310 fn `bindCondition`
- L317 fn `bindEvent`
- L348 **export** class `Ctx`
- L9904 **export** fn `cancelableSource`

## メソッド

- L361 `handle`
- L482 `manualMoveByRule`
- L522 `manual`
- L530 `nextPhase`
- L537 `enterPhase`
- L543 `runPhase`
- L691 `turnSwitch`
- L748 `chargeMana`
- L761 `auraAttached`
- L771 `playCard`
- L885 `picksOwnShields`
- L891 `playAlt`
- L911 `payAlt`
- L1001 `battleBonus`
- L1018 `attack`
- L1052 `respond`
- L1075 `run`
- L1111 `insertFront`
- L1115 `flushTriggers`
- L1136 `faceDownUntapped`
- L1140 `offerHandTriggers`
- L1197 `pickManaToUntap`
- L1213 `gateCandidates`
- L1220 `gateReady`
- L1230 `fireZoneGates`
- L1246 `execZoneGate`
- L1289 `addTrigger`
- L1294 `execPickTrigger`
- L1320 `takeResponse`
- L1327 `holdDiscard`
- L1340 `noteUse`
- L1345 `effectTasks`
- L1350 `exec`
- L2828 `hasShieldTrigger`
- L2834 `execShieldTrigger`
- L2893 `spellTriggerGranted`
- L2900 `chosenCount`
- L2907 `conditionalTrigger`
- L2916 `execAttackSwap`
- L3000 `carryAttackCount`
- L3009 `stackFromBattle`
- L3040 `execCommandUnseal`
- L3097 `finalField`
- L3103 `sealsLocked`
- L3111 `sealCard`
- L3130 `afterSealRemoved`
- L3158 `crossGear`
- L3165 `godLinkHeads`
- L3182 `linkGod`
- L3193 `checkForcedAttack`
- L3199 `gearFromUnder`
- L3216 `godHead`
- L3220 `execLeave`
- L3690 `payCandidates`
- L3745 `execEffect`
- L7739 `useFree`
- L7786 `playFree`
- L7822 `becomeTopCreature`
- L7841 `execMove`
- L7980 `popTop`
- L8003 `faceUpShields`
- L8009 `removeFromShield`
- L8027 `placeOnShield`
- L8050 `putUnder`
- L8076 `deckLookReplaced`
- L8083 `underPlaced`
- L8089 `fireHyperspatialTriggers`
- L8104 `setTapped`
- L8113 `moveTo`
- L8123 `putEvolutionFree`
- L8170 `evolveTask`
- L8174 `putIntoBattle`
- L8196 `lookAtTop`
- L8352 `awakenLink`
- L8396 `equipEvolveLink`
- L8431 `unlink`
- L8453 `removeOwnSeals`
- L8488 `soulRaid`
- L8521 `withTargets`
- L8697 `abilityTasks`
- L8713 `fireElementEntered`
- L8723 `doublesLeave`
- L8730 `turnTriggers`
- L8739 `triggerFrom`
- L8808 `addSimultaneousSubject`
- L8820 `untapCreature`
- L8836 `graveWatchers`
- L8840 `awake`
- L8845 `triggerOthers`
- L8853 `whoMatches`
- L8858 `emit`
- L9231 `random`
- L9237 `shuffle`
- L9252 `topOfDeck`
- L9257 `draw`
- L9319 `deckToGrave`
- L9329 `shieldStays`
- L9333 `moveCard`
- L9628 `deckLockedBy`
- L9633 `checkStateBased`
- L9689 `gameOver`
- L9715 `sendUnderToDeckBottom`
- L9730 `avertLossFromHand`
- L9747 `avertLossDestroySelf`
- L9784 `avertLossDestroyOwn`
- L9830 `avertLossUnder`
- L9846 `avertLoss`
- L9890 `name`
- L9898 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:365 · CROSS:367 · HYPERIZE:380 · CANCEL_EFFECT:389 · CONCEDE:399 · MANUAL_MOVE:402 · MANUAL_TAP:413 · MANUAL_DRAW:418 · MANUAL_SHUFFLE:423 · MANUAL_POWER:428 · MANUAL_LOG:433 · NEXT_PHASE:443 · END_TURN:446 · CHARGE_MANA:449 · PLAY_CARD:451 · ATTACK:454 · TAP_ABILITY:456

### runPhase
start:550 · draw:636 · end:646

### exec
phase:1353 · elseMana:1357 · costPick:1367 · turnSwitch:1389 · effect:1393 · denyTriggers:1422 · confirmOptional:1442 · castSpell:1462 · spellToGrave:1564 · enterBattle:1749 · leave:2106 · commandUnseal:2109 · attackSwap:2112 · attackSwapOrder:2115 · pickTrigger:2128 · stepTrigger:2131 · abilityEnd:2156 · kirifudash:2159 · attackEnd:2175 · linkRelease:2218 · hyperize:2236 · blockStep:2257 · attackResolve:2286 · directAttack:2315 · battle:2321 · battleWon:2486 · beforeBreak:2490 · breakShields:2498 · shieldTrigger:2805 · orderShieldTriggers:2808

### execLeave
stay:3363 · flipSource:3365 · foeBreaksShield:3371 · releaseCellToHyper:3375 · tapSource:3388 · tapSelf:3391 · millCheck:3394 · shedUnder:3406 · underToDeckBottom:3421 · gearBack:3431 · awakenSelf:3441 · unflip:3444 · shedTop:3458 · seal:3472 · escape:3481 · selfToMana:3491 · destroySelf:3494 · shieldToGrave:3497 · forbiddenCores:3512 · detachGear:3522 · faceUpShieldDown:3527 · faceUpShieldToGrave:3538 · avertCost:3556 · payCards:3589 · destroyOther:3626

### execEffect
draw:3752 · addManaFromDeck:3785 · addShieldFromDeck:3787 · choose:3795 · nextSummonDiscount:3800 · sealSelf:3804 · sealToDeckBottom:3807 · useTopIfNamed:3814 · grSideways:3829 · grTopToMana:3836 · drawPerManaCivThenBottom:3843 · drawExtra:3851 · peekTopPlay:3854 · manaThenReveal:3866 · gStrikeUsed:3883 · kingCombine:3886 · gachinkoPlay:3898 · twinSpellsThenEnter:3920 · swapElementMana:3942 · markUsed:3969 · deckTopTo:3974 · revealUntilSameCost:4044 · discardRandom:4066 · discardSwap:4105 · faceDownShieldCards:4131 · topTwoAsShield:4141 · fightEach:4156 · payTopCard:4167 · paidSummon:4198 · searchEvolveOntoSource:4253 · revealTopMulticolor:4273 · kingSpellDone:4280 · destroyDuplicates:4284 · seal:4302 · repeatSummonTriggers:4306 · parityLock:4313 · stackTwo:4323 · linkGods:4345 · lockSpellCost:4369 · gachinkoRepeat:4379 · revealDistinctTypes:4407 · markUsed:4428 · lockSpellCiv:4431 · graveAuraByDestroyedCost:4448 · grTopToBottom:4465 · untapFormerUnder:4477 · underRandomToGrave:4481 · discardUnder:4495 · optional:4556 · opponentMay:4566 · sBack:4570 · ifChosen:4581 · repeat:4586 · chooseDest:4615 · revealTopAll:4635 · revealUntil:4662 · revealPairByDiscard:4718 · returnThisSpell:4728 · soulRelease:4731 · winIfLastUnder:4749 · extraTurnPerTop:4757 · moveUnderMany:4764 · revealTopLure:4800 · markCreature:4828 · swapShieldDeckTop:4832 · splitPiles:4859 · raceTopThree:4883 · tuckUnder:4913 · flipAll:4930 · flipChosenPsychic:4941 · lockCostOfChosen:4956 · hyperPerChosenCost:4967 · equipChosenWeapon:4972 · attachGear:4997 · buzzRenda:5027 · upToTimes:5067 · magibomber:5077 · attachSelfToAttacker:5111 · lookAttachAura:5116 · grPerOtherAura:5152 · moveAura:5161 · grPerExcess:5167 · recastSelf:5172 · kirikoSpells:5185 · jojoMax:5225 · magiFight:5233 · auraFromGrave:5239 · blockedFoeDown:5245 · revealUntilDestroySmaller:5250 · tapManaQuake:5261 · revealFoePickBury:5285 · budgetPutFromManaGrave:5300 · revealAllRacePutOne:5324 · holdInHyperspatial:5349 · returnHeld:5354 · equipFromHyper:5362 · chooseRace:5388 · revealSpellsUnderSelf:5406 · castSpellUnderSelf:5418 · sabakiZ:5436 · tamaseedsBecomeCreatures:5442 · zeronLink:5445 · zeronBirth:5454 · zeroFoePower:5468 · civBury:5471 · buryOrdered:5496 · voidChoice:5511 · voidPut:5547 · crossSelf:5560 · mustAttackDestroy:5562 · underShield:5569 · crossToEvent:5587 · recross:5591 · yobinionFor:5606 · evolveOntoSelf:5617 · launcherE:5644 · lockAllBut:5669 · manual:5687 · extraTurn:5699 · skipRestOfTurn:5704 · ownerTopOrBottom:5713 · chooseName:5726 · useOnce:5746 · zoneGate:5751 · dSwitchFlip:5753 · winGame:5759 · breakShields:5763 · selfAction:5766 · turnStatic:5830 · playFree:5858 · cancelAttack:5875 · flipSelf:5882 · destroyTopCard:5906 · redrawHand:5924 · splitFate:5934 · castSelfTwin:5965 · castOwnTwin:5970 · atNextTurnStart:5989 · atTurnEnd:5990 · useAbilityOf:6003 · godLink:6048 · godUnlink:6063 · swapGraveMana:6081 · shieldForce:6090 · dynamo:6106 · shieldPlus:6117 · handPlay:6159 · revealTopUse:6195 · ninjaChange:6285 · payMana:6305 · nextUseDiscount:6317 · reorderGr:6320 · peekTopVivid:6333 · auraFromMana:6351 · gatherAuras:6365 · moveAuraToOtherGr:6366 · destroyHostAfterBlock:6386 · revealDistinctRaces:6395 · chooseUntap:6415 · countOlUse:6428 · grSummon:6436 · afterAttack:6447 · unlockHyper:6455 · drawWhenDestroyed:6460 · protectBelowChosen:6464 · ownerChoose:6471 · deckSpellDuel:6483 · stealSpells:6512 · noUntapWhileSource:6534 · pickEachCivFromGrave:6539 · revealMatching:6559 · doubleNextEnterTrigger:6582 · borrowAbilities:6585 · bottomThenEvolveSelf:6593 · skipNextUntap:6603 · shuffleElement:6610 · chooseNumber:6623 · lookAtHand:6633 · tapOrUntap:6638 · millFoeUntilCreature:6656 · civPick:6678 · echoFoeHand:6713 · popcorn:6743 · duelistLink:6768 · foeManaZero:6796 · breakAllButChosen:6799 · markLeaveIfAttacked:6805 · bottomAndRevive:6808 · revealPerHit:6825 · holdTappedBySource:6832 · unblockedDynamoBreak:6835 · revealSpellToCast:6839 · foePicksMyHand:6856 · deckSameNameForChosen:6868 · colorlessExtraBreak:6873 · revealPick:6880 · handUnderCreature:6909 · formerAurasToHand:6923 · grPickSummon:6926 · formerUnderToHand:6945 · foeBuryFaceUp:6948 · putDragheartCreature:6967 · announce:6983 · loseGame:6986 · putSelfFromHand:6989 · fight:6992 · fightPair:7001 · gachinko:7038 · flipShieldFace:7065 · forceBlock:7071 · conditional:7075 · chooseOne:7080 · lookAtTop:7114 · pickAttackTarget:7117 · redirectAttack:7133 · putSelfOnto:7148 · becomeChosen:7161 · lockAttackUpToChosenCost:7170 · enterFromGrave:7177 · castManaTwins:7180 · mekuraidDone:7216 · powerMod:7222 · grantKeyword:7244 · move:7267 · millUntil:7273 · ownerSacrifice:7283 · bounce:7288 · toHand:7289 · shieldToHand:7290 · graveyardToHand:7291 · toMana:7292 · toGraveyard:7293 · toShield:7294 · toDeckBottom:7295 · toDeckTop:7296 · putIntoBattle:7297 · destroy:7299 · ignoreStayThisTurn:7307 · tap:7310 · untap:7316 · turnFaceDown:7323 · putSelfIntoBattle:7328 · warpSummon:7335 · shuffleDeck:7347 · graveToDeckBottom:7354 · keepOneEachToDeck:7377 · graveyardToDeck:7428 · refreshHandShields:7459 · selfUnder:7490 · underOrShieldPile:7503 · revealTopUseOr:7551 · peekTopUse:7568 · revealTopCard:7603 · playRevealed:7660 · soulRaid:7683 · removeOwnSeals:7685 · equipEvolveLink:7687 · awakenLink:7690 · shieldGamble:7693 · playFromHandFree:7713

### execMove
abyss:7886 · battle:7895 · under:7915 · deckTop:7918 · deckBottom:7930 · shieldTop:7932

### emit
CARD_DRAWN:8864 · CREATURE_SUMMONED:8870 · CREATURE_DESTROYED:8963 · CARD_MOVED:9012 · CREATURE_LEFT:9051 · ATTACK_DECLARED:9063 · CREATURE_TAPPED:9088 · SHIELD_LEFT:9102 · UNDER_LEFT:9117 · CARD_TARGETED:9124 · BLOCKED:9131 · BATTLE_WON:9144 · TURN_STARTED:9160 · TURN_ENDED:9163 · BROKE_SHIELDS:9166 · SHIELD_BROKEN:9173 · SHIELD_ADDED:9178 · CARD_DISCARDED:9185 · CARD_PLAYED:9205 · SPELL_CAST:9214

