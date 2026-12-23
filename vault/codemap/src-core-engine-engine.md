---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/engine.ts（10886行）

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
- L10881 **export** fn `cancelableSource`

## メソッド

- L385 `handle`
- L513 `manualMoveByRule`
- L553 `manual`
- L561 `nextPhase`
- L568 `enterPhase`
- L574 `runPhase`
- L723 `turnSwitch`
- L782 `chargeMana`
- L795 `auraAttached`
- L805 `playCard`
- L920 `picksOwnShields`
- L926 `playAlt`
- L946 `payAlt`
- L1036 `battleBonus`
- L1055 `attack`
- L1093 `respond`
- L1116 `run`
- L1152 `insertFront`
- L1156 `flushTriggers`
- L1177 `faceDownUntapped`
- L1181 `offerHandTriggers`
- L1238 `pickManaToUntap`
- L1254 `gateCandidates`
- L1261 `gateReady`
- L1271 `fireZoneGates`
- L1287 `execZoneGate`
- L1330 `addTrigger`
- L1335 `execPickTrigger`
- L1361 `takeResponse`
- L1368 `holdDiscard`
- L1381 `noteUse`
- L1386 `effectTasks`
- L1391 `exec`
- L3150 `hasShieldTrigger`
- L3156 `execShieldTrigger`
- L3216 `spellTriggerGranted`
- L3223 `chosenCount`
- L3230 `conditionalTrigger`
- L3239 `execAttackSwap`
- L3323 `carryAttackCount`
- L3332 `stackFromBattle`
- L3363 `execCommandUnseal`
- L3420 `finalField`
- L3426 `sealsLocked`
- L3435 `sealCard`
- L3454 `afterSealRemoved`
- L3482 `crossGear`
- L3489 `godLinkHeads`
- L3508 `linkGod`
- L3519 `checkForcedAttack`
- L3525 `gearFromUnder`
- L3542 `godHead`
- L3546 `execLeave`
- L4066 `payCandidates`
- L4128 `discardingPlayer`
- L4134 `execEffect`
- L8573 `useFree`
- L8620 `playFree`
- L8656 `becomeTopCreature`
- L8675 `execMove`
- L8817 `popTop`
- L8840 `faceUpShields`
- L8846 `removeFromShield`
- L8864 `placeOnShield`
- L8887 `putUnder`
- L8915 `deckLookReplaced`
- L8922 `underPlaced`
- L8928 `fireHyperspatialTriggers`
- L8943 `setTapped`
- L8952 `moveTo`
- L8962 `putEvolutionFree`
- L9009 `evolveTask`
- L9013 `putIntoBattle`
- L9035 `lookAtTop`
- L9203 `awakenLink`
- L9247 `equipEvolveLink`
- L9283 `splitGodLink`
- L9295 `unlink`
- L9317 `removeOwnSeals`
- L9352 `soulRaid`
- L9385 `stacked`
- L9393 `withTargets`
- L9591 `abilityTasks`
- L9607 `fireElementEntered`
- L9617 `doublesLeave`
- L9624 `turnTriggers`
- L9634 `superTriggerLocked`
- L9638 `triggerFrom`
- L9709 `addSimultaneousSubject`
- L9721 `untapCreature`
- L9737 `graveWatchers`
- L9741 `awake`
- L9746 `triggerOthers`
- L9754 `whoMatches`
- L9759 `emit`
- L10149 `random`
- L10155 `shuffle`
- L10170 `topOfDeck`
- L10175 `draw`
- L10237 `deckToGrave`
- L10247 `shieldStays`
- L10251 `moveCard`
- L10572 `deckLockedBy`
- L10577 `checkStateBased`
- L10642 `gameOver`
- L10668 `sendUnderToDeckBottom`
- L10683 `avertLossFromHand`
- L10706 `avertLossDestroySelf`
- L10761 `avertLossDestroyOwn`
- L10807 `avertLossUnder`
- L10823 `avertLoss`
- L10867 `name`
- L10875 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:389 · CROSS:391 · HYPERIZE:404 · CANCEL_EFFECT:413 · CONCEDE:423 · MANUAL_MOVE:426 · MANUAL_TAP:437 · MANUAL_DRAW:442 · MANUAL_SHUFFLE:447 · MANUAL_POWER:452 · MANUAL_LOG:457 · NEXT_PHASE:467 · END_TURN:470 · CHARGE_MANA:473 · PLAY_CARD:475 · ATTACK:478 · TAP_ABILITY:480

### runPhase
start:581 · draw:668 · end:678

### exec
phase:1394 · elseMana:1398 · costPick:1408 · turnSwitch:1430 · effect:1434 · denyTriggers:1471 · confirmOptional:1491 · castSpell:1511 · spellToGrave:1629 · enterBattle:1834 · leave:2227 · commandUnseal:2235 · attackSwap:2238 · attackSwapOrder:2241 · pickTrigger:2254 · stepTrigger:2257 · abilityEnd:2282 · kirifudash:2285 · attackEnd:2301 · linkRelease:2344 · hyperize:2362 · blockStep:2383 · attackResolve:2414 · directAttack:2443 · battle:2449 · battleWon:2693 · beforeBreak:2697 · breakShields:2709 · shieldTrigger:3127 · orderShieldTriggers:3130

### execLeave
stay:3690 · foeTopParity:3693 · discardSelf:3711 · effects:3714 · flipSource:3717 · foeBreaksShield:3723 · releaseCellToHyper:3727 · tapSource:3740 · tapSelf:3743 · underSource:3746 · millCheck:3749 · shedUnder:3761 · underToDeckBottom:3776 · gearBack:3786 · awakenSelf:3796 · unflip:3799 · shedTop:3813 · seal:3827 · escape:3836 · selfToMana:3846 · destroySelf:3849 · shieldToGrave:3852 · forbiddenCores:3867 · detachGear:3877 · faceUpShieldDown:3882 · faceUpShieldToGrave:3893 · avertCost:3911 · payCards:3944 · destroyOther:3983

### execEffect
draw:4144 · addManaFromDeck:4177 · addShieldFromDeck:4179 · choose:4187 · nextSummonDiscount:4192 · sealSelf:4203 · sealToDeckBottom:4206 · useTopIfNamed:4213 · eachChosen:4228 · openPack:4235 · swapShieldsDeck:4266 · castleToHand:4283 · enterOnCards:4298 · grSideways:4313 · grTopToMana:4320 · drawPerManaCivThenBottom:4327 · drawExtra:4335 · peekTopPlay:4338 · manaThenReveal:4350 · gStrikeUsed:4367 · kingCombine:4370 · gachinkoPlay:4382 · twinSpellsThenEnter:4404 · swapElementMana:4426 · markUsed:4453 · deckTopTo:4458 · revealUntilSameCost:4532 · discardRandom:4554 · discardSwap:4598 · faceDownShieldCards:4624 · topTwoAsShield:4634 · fightEach:4649 · offerTrigger:4660 · payTopCard:4663 · paidSummon:4695 · searchEvolveOntoSource:4750 · revealTopMulticolor:4770 · kingSpellDone:4777 · destroyDuplicates:4781 · seal:4799 · repeatSummonTriggers:4803 · parityLock:4810 · stackTwo:4820 · linkGods:4842 · lockSpellCost:4866 · gachinkoRepeat:4876 · revealDistinctTypes:4909 · markUsed:4930 · lockSpellCiv:4933 · graveAuraByDestroyedCost:4950 · grTopToBottom:4967 · untapFormerUnder:4979 · underRandomToGrave:4983 · discardUnder:4997 · optional:5063 · opponentMay:5073 · sBack:5077 · ifChosen:5088 · repeat:5093 · chooseDest:5131 · revealTopAll:5151 · revealUntil:5178 · revealPairByDiscard:5242 · returnThisSpell:5252 · soulRelease:5255 · winIfLastUnder:5273 · extraTurnPerTop:5281 · moveUnderMany:5288 · revealTopLure:5324 · markCreature:5352 · swapShieldDeckTop:5356 · splitPiles:5383 · raceTopThree:5407 · tuckUnder:5437 · flipAll:5454 · flipChosenPsychic:5465 · lockCostOfChosen:5480 · hyperPerChosenCost:5491 · equipChosenWeapon:5496 · attachGear:5521 · buzzRenda:5551 · upToTimes:5591 · magibomber:5601 · attachSelfToAttacker:5635 · lookAttachAura:5640 · grPerOtherAura:5676 · moveAura:5685 · grPerExcess:5692 · recastSelf:5697 · kirikoSpells:5710 · jojoMax:5750 · magiFight:5758 · auraFromGrave:5764 · blockedFoeDown:5770 · revealUntilDestroySmaller:5775 · tapManaQuake:5786 · revealFoePickBury:5810 · budgetPutFromManaGrave:5825 · revealAllRacePutOne:5849 · holdInHyperspatial:5874 · returnHeld:5879 · equipFromHyper:5887 · chooseRace:5913 · revealSpellsUnderSelf:5935 · castSpellUnderSelf:5947 · sabakiZ:5965 · tamaseedsBecomeCreatures:5971 · zeronLink:5974 · zeronBirth:5983 · zeroFoePower:5997 · civBury:6000 · buryOrdered:6025 · voidChoice:6040 · voidPut:6076 · crossSelf:6089 · mustAttackDestroy:6091 · underShield:6098 · crossToEvent:6116 · recross:6120 · yobinionFor:6135 · evolveOntoSelf:6146 · launcherE:6173 · returnBattlers:6204 · stripAllUnder:6210 · shuffleShields:6220 · returnUnderOfChosen:6232 · deckUnderChosen:6242 · thrillingThree:6255 · lockAllBut:6263 · manual:6281 · extraTurn:6293 · foeTopCost:6300 · addRaceTurn:6309 · ifTopAll:6320 · flipAnyOwn:6327 · chosenOnTop:6338 · skipRestOfTurn:6343 · ownerTopOrBottom:6352 · chooseName:6365 · useOnce:6385 · zoneGate:6390 · dSwitchFlip:6392 · janken:6398 · evolvePerOwn:6437 · drawByIllustrator:6454 · putPerOwnCost:6468 · winGame:6477 · breakShields:6481 · selfAction:6484 · turnStatic:6548 · unlinkGod:6577 · playFree:6596 · cancelAttack:6615 · flipSelf:6625 · destroyTopCard:6649 · skipBattle:6667 · swapHandMana:6670 · redrawHand:6682 · splitFate:6692 · castSelfTwin:6723 · castOwnTwin:6728 · atNextTurnStart:6747 · atTurnEnd:6748 · useAbilityOf:6752 · godLink:6797 · godUnlink:6812 · swapGraveMana:6823 · shieldForce:6832 · dynamo:6848 · shieldPlus:6859 · handPlay:6901 · revealTopUse:6937 · ninjaChange:7027 · payMana:7047 · nextUseDiscount:7059 · reorderGr:7062 · peekTopVivid:7075 · auraFromMana:7093 · gatherAuras:7107 · moveAuraToOtherGr:7108 · destroyHostAfterBlock:7128 · revealDistinctRaces:7137 · chooseUntap:7157 · countOlUse:7170 · grSummon:7178 · afterAttack:7189 · unlockHyper:7197 · drawWhenDestroyed:7202 · protectBelowChosen:7206 · ownerChoose:7213 · deckSpellDuel:7225 · stealSpells:7254 · noUntapWhileSource:7276 · pickEachCivFromGrave:7281 · revealMatching:7301 · doubleNextEnterTrigger:7326 · borrowAbilities:7329 · bottomThenEvolveSelf:7337 · skipNextUntap:7347 · shuffleElement:7354 · chooseNumber:7367 · numberFromChosen:7377 · lookAtHand:7382 · tapOrUntap:7387 · millFoeUntilCreature:7405 · civPick:7427 · echoFoeHand:7462 · popcorn:7492 · duelistLink:7517 · foeManaZero:7545 · breakAllButChosen:7548 · markLeaveIfAttacked:7554 · openToAttack:7557 · lockPair:7560 · bottomAndRevive:7567 · revealPerHit:7584 · holdTappedBySource:7591 · unblockedDynamoBreak:7594 · revealSpellToCast:7598 · foePicksMyHand:7615 · deckSameNameForChosen:7627 · colorlessExtraBreak:7632 · revealPick:7639 · handUnderCreature:7669 · formerAurasToHand:7683 · grPickSummon:7686 · formerUnderToHand:7705 · foeBuryFaceUp:7709 · putDragheartCreature:7728 · announce:7744 · loseGame:7747 · putSelfFromHand:7750 · fight:7753 · fightPair:7762 · gachinko:7799 · flipShieldFace:7827 · destroyAttackTarget:7833 · uncrossAll:7838 · millDestroyCheaper:7842 · crossFormerGears:7851 · askDiscardShield:7858 · swapBlocker:7867 · gearAndHost:7875 · forceBlock:7885 · conditional:7894 · chooseOne:7899 · lookAtTop:7933 · pickAttackTarget:7936 · redirectAttack:7952 · putSelfOnto:7967 · becomeChosen:7980 · lockAttackUpToChosenCost:7989 · enterFromGrave:7996 · castManaTwins:7999 · mekuraidDone:8035 · powerMod:8041 · grantKeyword:8064 · move:8090 · foeTappedToPile:8096 · millUntil:8102 · ownerSacrifice:8112 · bounce:8117 · toHand:8118 · shieldToHand:8119 · graveyardToHand:8120 · toMana:8121 · toGraveyard:8122 · toShield:8123 · toDeckBottom:8124 · toDeckTop:8125 · putIntoBattle:8126 · destroy:8128 · ignoreStayThisTurn:8139 · tap:8142 · untap:8149 · turnFaceDown:8156 · putSelfIntoBattle:8161 · warpSummon:8168 · shuffleDeck:8180 · graveToDeckBottom:8187 · keepOneEachToDeck:8210 · graveyardToDeck:8261 · refreshHandShields:8292 · selfUnder:8323 · underOrShieldPile:8336 · revealTopUseOr:8384 · peekTopUse:8401 · revealTopCard:8436 · playRevealed:8493 · soulRaid:8517 · removeOwnSeals:8519 · equipEvolveLink:8521 · awakenLink:8524 · shieldGamble:8527 · playFromHandFree:8547

### execMove
abyss:8720 · battle:8729 · under:8749 · deckTop:8752 · deckBottom:8764 · shieldTop:8766

### emit
CARD_DRAWN:9765 · CREATURE_SUMMONED:9771 · CREATURE_DESTROYED:9865 · CARD_MOVED:9916 · CREATURE_LEFT:9956 · ATTACK_DECLARED:9968 · CREATURE_TAPPED:9999 · SHIELD_LEFT:10014 · UNDER_LEFT:10029 · CARD_TARGETED:10036 · BLOCKED:10043 · BATTLE_WON:10052 · TURN_STARTED:10069 · TURN_ENDED:10072 · BROKE_SHIELDS:10075 · SHIELD_BROKEN:10083 · SHIELD_ADDED:10088 · CARD_DISCARDED:10095 · CARD_PLAYED:10122 · SPELL_CAST:10132

