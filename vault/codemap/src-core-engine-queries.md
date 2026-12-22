---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1701行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L70 fn `creatureIfMet`
- L82 fn `asTamaseed`
- L90 fn `withGodLinks`
- L111 **export** fn `godLinkKinds`
- L118 **export** fn `psychicBackDef`
- L130 fn `withSouls`
- L150 fn `withSurvivors`
- L164 **export** fn `forbiddenDef`
- L188 **export** fn `isIgnored`
- L198 **export** fn `battleCards`
- L204 **export** fn `battleAndFields`
- L209 **export** fn `castleShields`
- L213 **export** fn `isCastleDef`
- L218 **export** fn `canSummonFromZone`
- L228 **export** fn `canChargeCard`
- L236 **export** fn `graveManaLocked`
- L242 **export** fn `zoneSummonSource`
- L259 fn `shieldCopyDef`
- L267 fn `hyperDef`
- L284 **export** fn `hyperizeCandidates`
- L302 **export** fn `manaHasAllCivs`
- L315 fn `payCivs`
- L322 fn `hasRace`
- L326 **export** fn `matchFilter`
- L336 **export** fn `matchTwinSpellSide`
- L345 fn `matchFilterImpl`
- L460 **export** fn `canTapAbility`
- L467 **export** fn `gearsOn`
- L472 **export** fn `matchFace`
- L495 **export** interface `ActiveStatic`
- L502 **export** fn `activeStatics`
- L506 fn `activeStaticsImpl`
- L527 **export** fn `abilitiesIgnored`
- L535 fn `turnIgnored`
- L549 fn `permanentIgnores`
- L560 **export** fn `spellEffectsIgnored`
- L567 fn `namedIgnored`
- L576 **export** fn `cardLabel`
- L593 **export** fn `shieldTriggerIgnored`
- L610 **export** fn `shieldTriggerLocked`
- L618 fn `ownerMatches`
- L622 fn `appliesToCreature`
- L632 fn `mergeKeywords`
- L647 **export** fn `keywords`
- L651 fn `keywordsImpl`
- L668 **export** fn `withoutAttackLocks`
- L674 **export** fn `ignoresAttackLocks`
- L678 **export** fn `power`
- L682 fn `powerImpl`
- L702 **export** fn `breakerCount`
- L722 fn `justDiving`
- L729 **export** fn `isUntargetable`
- L739 **export** fn `cannotBeAttacked`
- L745 **export** fn `oncePerTurnCostMods`
- L766 **export** fn `effectiveCost`
- L770 fn `effectiveCostImpl`
- L840 fn `civFloor`
- L845 **export** fn `evolveCount`
- L850 fn `bestEvolveTotal`
- L857 **export** fn `usesHyperEnergy`
- L865 **export** fn `sasageruCandidates`
- L877 **export** fn `minimalSacrifice`
- L892 **export** fn `playLimitReached`
- L907 **export** fn `isAura`
- L911 **export** fn `isCrossGear`
- L916 **export** fn `isGrCard`
- L921 **export** fn `canCross`
- L931 **export** fn `cannotLeaveNow`
- L941 **export** fn `cannotLose`
- L951 **export** fn `handProtected`
- L956 **export** fn `forcedAttackers`
- L961 **export** fn `entryBlocked`
- L972 **export** fn `useBlocked`
- L990 **export** fn `freeCross`
- L995 **export** fn `crossCost`
- L999 **export** fn `playRestriction`
- L1033 **export** fn `isSummoningSick`
- L1042 **export** fn `canAttackWith`
- L1046 fn `canAttackWithImpl`
- L1065 **export** fn `attackTargets`
- L1069 fn `attackTargetsImpl`
- L1108 **export** fn `blockersFor`
- L1136 fn `wantsPermanent`
- L1140 **export** fn `targetCandidates`
- L1169 **export** fn `countQuantity`
- L1195 **export** fn `evalCondition`
- L1362 fn `simpleSpec`
- L1367 **export** fn `multiEvolveSpec`
- L1372 **export** fn `evolveSourceCandidates`
- L1385 **export** fn `validEvolveSources`
- L1396 **export** fn `defaultEvolveSources`
- L1420 **export** fn `evolutionBases`
- L1436 fn `matchesEvolvesFrom`
- L1445 **export** fn `canBeEvolutionSource`
- L1459 **export** fn `choosePayment`
- L1466 **export** fn `untappedPaySources`
- L1474 **export** fn `manaNumber`
- L1479 **export** fn `payMana`
- L1527 fn `assignCivs`
- L1545 **export** fn `altCost`
- L1567 **export** fn `altPayment`
- L1572 **export** fn `altPlaysOf`
- L1587 **export** fn `altUsable`
- L1602 **export** fn `canPlayAlt`
- L1610 **export** fn `fushigiCandidates`
- L1614 **export** fn `canPlay`
- L1618 fn `canPlayImpl`
- L1638 **export** fn `untappedManaCount`
- L1643 **export** fn `resolvingSpells`
- L1650 **export** fn `handCards`
- L1657 **export** fn `zoneList`
- L1661 **export** fn `isIdle`
- L1665 **export** fn `instancesIn`
- L1670 **export** fn `attackSwapCandidates`
- L1697 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1197 · and:1199 · or:1201 · compare:1203 · attackedThisTurn:1208 · selfIsEvolution:1210 · summonedThisTurn:1216 · castThisTurn:1218 · turnTally:1220 · chosenDistinctNames:1230 · didNot:1234 · leftBattleThisTurn:1236 · shieldLeftThisTurn:1238 · enteredFreeThisTurn:1240 · nthAttackThisTurn:1242 · enteredNamedThisTurn:1244 · firstAttackThisTurn:1246 · crossed:1248 · entry:1252 · godLinked:1261 · shieldForce:1263 · selfPower:1267 · paidWithRace:1272 · hadUnderCost:1274 · godLinkCount:1276 · selfMatches:1278 · attackingPlayer:1280 · shieldAddedThisTurn:1282 · destroyedThisTurn:1284 · selfAttacking:1286 · civsInBattle:1288 · gearAttached:1300 · selfTapped:1304 · wonBattleThisTurn:1306 · selfEnteredThisTurn:1308 · attackedWithPower:1310 · subjectEnteredFree:1314 · enteredThisTurn:1316 · underCount:1320 · opponentTurn:1322 · inExtraTurn:1324 · shieldsBrokenThisTurn:1326 · playedFreeThisTurn:1328 · enteredByRevolution:1332 · usedThisTurn:1334 · chosenMatches:1336 · selfEnteredByAlt:1340 · selfHyper:1342 · selfSealed:1344 · manaPutThisTurn:1346 · selfUntappedAtStart:1348 · firstTapThisTurn:1350

