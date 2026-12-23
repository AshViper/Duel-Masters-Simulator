---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（9259行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L116 **export** interface `ApplyResult`
- L121 **export** fn `applyAction`
- L125 fn `applyOne`
- L140 **export** class `IllegalAction`
- L142 interface `Response`
- L209 **export** fn `describeTrigger`
- L219 **export** interface `PendingEffectItem`
- L231 **export** fn `pendingEffectList`
- L257 fn `civAssignable`
- L274 fn `bindSubjectFilters`
- L306 fn `bindCondition`
- L313 fn `bindEvent`
- L343 **export** class `Ctx`
- L9254 **export** fn `cancelableSource`

## メソッド

- L356 `handle`
- L471 `manualMoveByRule`
- L511 `manual`
- L519 `nextPhase`
- L526 `enterPhase`
- L532 `runPhase`
- L678 `turnSwitch`
- L735 `chargeMana`
- L748 `playCard`
- L857 `picksOwnShields`
- L863 `playAlt`
- L883 `payAlt`
- L964 `battleBonus`
- L981 `attack`
- L1012 `respond`
- L1035 `run`
- L1071 `insertFront`
- L1075 `flushTriggers`
- L1096 `faceDownUntapped`
- L1100 `offerHandTriggers`
- L1151 `pickManaToUntap`
- L1167 `gateCandidates`
- L1174 `gateReady`
- L1184 `fireZoneGates`
- L1200 `execZoneGate`
- L1243 `addTrigger`
- L1248 `execPickTrigger`
- L1274 `takeResponse`
- L1280 `effectTasks`
- L1285 `exec`
- L2641 `hasShieldTrigger`
- L2647 `execShieldTrigger`
- L2705 `spellTriggerGranted`
- L2712 `chosenCount`
- L2719 `conditionalTrigger`
- L2728 `execAttackSwap`
- L2811 `carryAttackCount`
- L2820 `stackFromBattle`
- L2851 `execCommandUnseal`
- L2908 `finalField`
- L2914 `sealsLocked`
- L2922 `sealCard`
- L2941 `afterSealRemoved`
- L2969 `crossGear`
- L2976 `godLinkHeads`
- L2993 `linkGod`
- L3004 `checkForcedAttack`
- L3010 `gearFromUnder`
- L3027 `godHead`
- L3031 `execLeave`
- L3491 `payCandidates`
- L3546 `execEffect`
- L7160 `useFree`
- L7207 `playFree`
- L7244 `execMove`
- L7382 `popTop`
- L7405 `faceUpShields`
- L7411 `removeFromShield`
- L7429 `placeOnShield`
- L7452 `putUnder`
- L7478 `deckLookReplaced`
- L7485 `underPlaced`
- L7491 `fireHyperspatialTriggers`
- L7506 `setTapped`
- L7515 `moveTo`
- L7525 `putEvolutionFree`
- L7572 `evolveTask`
- L7576 `putIntoBattle`
- L7598 `lookAtTop`
- L7754 `awakenLink`
- L7789 `equipEvolveLink`
- L7824 `unlink`
- L7846 `removeOwnSeals`
- L7881 `soulRaid`
- L7914 `withTargets`
- L8088 `abilityTasks`
- L8104 `fireElementEntered`
- L8114 `doublesLeave`
- L8120 `triggerFrom`
- L8186 `addSimultaneousSubject`
- L8198 `untapCreature`
- L8214 `graveWatchers`
- L8218 `awake`
- L8223 `triggerOthers`
- L8231 `whoMatches`
- L8236 `emit`
- L8597 `random`
- L8603 `shuffle`
- L8618 `topOfDeck`
- L8623 `draw`
- L8685 `deckToGrave`
- L8695 `shieldStays`
- L8699 `moveCard`
- L8978 `deckLockedBy`
- L8983 `checkStateBased`
- L9039 `gameOver`
- L9065 `sendUnderToDeckBottom`
- L9080 `avertLossFromHand`
- L9097 `avertLossDestroySelf`
- L9134 `avertLossDestroyOwn`
- L9180 `avertLossUnder`
- L9196 `avertLoss`
- L9240 `name`
- L9248 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:360 · CROSS:362 · HYPERIZE:375 · CANCEL_EFFECT:384 · CONCEDE:394 · MANUAL_MOVE:397 · MANUAL_TAP:408 · MANUAL_DRAW:413 · MANUAL_SHUFFLE:418 · MANUAL_POWER:423 · MANUAL_LOG:428 · NEXT_PHASE:438 · END_TURN:441 · CHARGE_MANA:444 · PLAY_CARD:446 · ATTACK:449 · TAP_ABILITY:451

### runPhase
start:539 · draw:623 · end:633

### exec
phase:1288 · elseMana:1292 · costPick:1302 · turnSwitch:1324 · effect:1328 · denyTriggers:1349 · confirmOptional:1369 · castSpell:1389 · spellToGrave:1489 · enterBattle:1657 · leave:2010 · commandUnseal:2013 · attackSwap:2016 · attackSwapOrder:2019 · pickTrigger:2032 · stepTrigger:2035 · abilityEnd:2060 · kirifudash:2063 · attackEnd:2079 · linkRelease:2118 · hyperize:2136 · blockStep:2157 · attackResolve:2185 · battle:2211 · battleWon:2346 · beforeBreak:2350 · breakShields:2358 · shieldTrigger:2618 · orderShieldTriggers:2621

### execLeave
stay:3169 · flipSource:3171 · foeBreaksShield:3177 · releaseCellToHyper:3181 · tapSelf:3194 · millCheck:3197 · shedUnder:3209 · underToDeckBottom:3224 · gearBack:3234 · awakenSelf:3244 · unflip:3247 · shedTop:3261 · seal:3275 · escape:3284 · selfToMana:3294 · destroySelf:3297 · shieldToGrave:3300 · forbiddenCores:3315 · detachGear:3325 · faceUpShieldDown:3330 · faceUpShieldToGrave:3341 · avertCost:3359 · payCards:3392 · destroyOther:3429

### execEffect
draw:3553 · addManaFromDeck:3586 · addShieldFromDeck:3588 · choose:3596 · nextSummonDiscount:3601 · sealSelf:3605 · drawPerManaCivThenBottom:3608 · drawExtra:3616 · peekTopPlay:3619 · manaThenReveal:3631 · gStrikeUsed:3648 · kingCombine:3651 · gachinkoPlay:3663 · twinSpellsThenEnter:3684 · swapElementMana:3706 · markUsed:3733 · deckTopTo:3738 · revealUntilSameCost:3797 · discardRandom:3819 · destroyDuplicates:3854 · seal:3872 · repeatSummonTriggers:3876 · parityLock:3883 · stackTwo:3893 · linkGods:3915 · lockSpellCost:3939 · gachinkoRepeat:3949 · revealDistinctTypes:3976 · markUsed:3997 · lockSpellCiv:4000 · untapFormerUnder:4011 · underRandomToGrave:4015 · discardUnder:4029 · optional:4090 · opponentMay:4100 · sBack:4104 · ifChosen:4115 · repeat:4120 · chooseDest:4145 · revealTopAll:4165 · revealUntil:4192 · revealPairByDiscard:4243 · returnThisSpell:4253 · soulRelease:4256 · winIfLastUnder:4274 · extraTurnPerTop:4282 · moveUnderMany:4289 · revealTopLure:4325 · markCreature:4353 · swapShieldDeckTop:4357 · splitPiles:4384 · raceTopThree:4408 · tuckUnder:4438 · flipAll:4455 · flipChosenPsychic:4465 · lockCostOfChosen:4480 · hyperPerChosenCost:4491 · equipChosenWeapon:4496 · attachGear:4521 · buzzRenda:4551 · upToTimes:4591 · magibomber:4601 · attachSelfToAttacker:4635 · lookAttachAura:4640 · grPerOtherAura:4676 · moveAura:4685 · grPerExcess:4691 · recastSelf:4696 · kirikoSpells:4702 · jojoMax:4742 · magiFight:4750 · auraFromGrave:4756 · blockedFoeDown:4762 · revealUntilDestroySmaller:4767 · tapManaQuake:4778 · revealFoePickBury:4802 · budgetPutFromManaGrave:4817 · revealAllRacePutOne:4841 · holdInHyperspatial:4866 · returnHeld:4871 · equipFromHyper:4879 · chooseRace:4905 · revealSpellsUnderSelf:4923 · castSpellUnderSelf:4935 · sabakiZ:4953 · tamaseedsBecomeCreatures:4959 · zeronLink:4962 · zeronBirth:4971 · zeroFoePower:4985 · civBury:4988 · buryOrdered:5013 · voidChoice:5028 · voidPut:5064 · crossSelf:5077 · mustAttackDestroy:5079 · underShield:5086 · crossToEvent:5104 · recross:5108 · yobinionFor:5123 · evolveOntoSelf:5134 · launcherE:5161 · lockAllBut:5186 · manual:5204 · extraTurn:5216 · skipRestOfTurn:5221 · ownerTopOrBottom:5230 · chooseName:5243 · useOnce:5263 · zoneGate:5268 · dSwitchFlip:5270 · winGame:5276 · breakShields:5280 · selfAction:5283 · turnStatic:5340 · playFree:5368 · cancelAttack:5385 · flipSelf:5392 · destroyTopCard:5415 · splitFate:5430 · castSelfTwin:5461 · castOwnTwin:5466 · atNextTurnStart:5485 · atTurnEnd:5486 · useAbilityOf:5499 · godLink:5537 · godUnlink:5552 · swapGraveMana:5570 · shieldForce:5579 · dynamo:5595 · shieldPlus:5606 · handPlay:5648 · revealTopUse:5684 · ninjaChange:5774 · payMana:5794 · nextUseDiscount:5805 · reorderGr:5808 · peekTopVivid:5821 · auraFromMana:5839 · gatherAuras:5853 · moveAuraToOtherGr:5854 · destroyHostAfterBlock:5874 · revealDistinctRaces:5883 · chooseUntap:5903 · countOlUse:5916 · grSummon:5924 · afterAttack:5935 · unlockHyper:5943 · drawWhenDestroyed:5948 · protectBelowChosen:5952 · ownerChoose:5959 · deckSpellDuel:5971 · stealSpells:6000 · noUntapWhileSource:6022 · pickEachCivFromGrave:6027 · revealMatching:6047 · doubleNextEnterTrigger:6070 · borrowAbilities:6073 · bottomThenEvolveSelf:6081 · skipNextUntap:6091 · shuffleElement:6094 · chooseNumber:6107 · lookAtHand:6117 · tapOrUntap:6122 · millFoeUntilCreature:6140 · civPick:6162 · echoFoeHand:6197 · popcorn:6227 · duelistLink:6252 · foeManaZero:6280 · breakAllButChosen:6283 · markLeaveIfAttacked:6289 · bottomAndRevive:6292 · revealPerHit:6309 · holdTappedBySource:6316 · unblockedDynamoBreak:6319 · revealSpellToCast:6323 · foePicksMyHand:6340 · deckSameNameForChosen:6352 · colorlessExtraBreak:6357 · revealPick:6364 · handUnderCreature:6393 · formerUnderToHand:6407 · foeBuryFaceUp:6410 · loseGame:6429 · putSelfFromHand:6432 · fight:6435 · fightPair:6444 · gachinko:6481 · flipShieldFace:6507 · forceBlock:6513 · conditional:6517 · chooseOne:6522 · lookAtTop:6556 · pickAttackTarget:6559 · redirectAttack:6575 · putSelfOnto:6590 · becomeChosen:6603 · lockAttackUpToChosenCost:6612 · enterFromGrave:6619 · castManaTwins:6622 · mekuraidDone:6658 · powerMod:6664 · grantKeyword:6685 · move:6706 · ownerSacrifice:6708 · bounce:6713 · toHand:6714 · shieldToHand:6715 · graveyardToHand:6716 · toMana:6717 · toGraveyard:6718 · toShield:6719 · toDeckBottom:6720 · toDeckTop:6721 · putIntoBattle:6722 · destroy:6724 · ignoreStayThisTurn:6732 · tap:6735 · untap:6741 · turnFaceDown:6748 · putSelfIntoBattle:6753 · warpSummon:6760 · shuffleDeck:6772 · graveToDeckBottom:6779 · keepOneEachToDeck:6802 · graveyardToDeck:6853 · refreshHandShields:6883 · selfUnder:6914 · underOrShieldPile:6927 · revealTopUseOr:6975 · peekTopUse:6992 · revealTopCard:7027 · playRevealed:7084 · soulRaid:7107 · removeOwnSeals:7109 · equipEvolveLink:7111 · awakenLink:7114 · shieldGamble:7117 · playFromHandFree:7137

### execMove
abyss:7289 · battle:7298 · under:7318 · deckTop:7321 · deckBottom:7333 · shieldTop:7335

### emit
CARD_DRAWN:8242 · CREATURE_SUMMONED:8248 · CREATURE_DESTROYED:8340 · CARD_MOVED:8383 · CREATURE_LEFT:8422 · ATTACK_DECLARED:8434 · CREATURE_TAPPED:8459 · SHIELD_LEFT:8470 · UNDER_LEFT:8485 · CARD_TARGETED:8492 · BLOCKED:8499 · BATTLE_WON:8512 · TURN_STARTED:8527 · TURN_ENDED:8530 · BROKE_SHIELDS:8533 · SHIELD_BROKEN:8540 · SHIELD_ADDED:8545 · CARD_DISCARDED:8551 · CARD_PLAYED:8571 · SPELL_CAST:8580

