---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1681行）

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
- L458 **export** fn `canTapAbility`
- L465 **export** fn `gearsOn`
- L470 **export** fn `matchFace`
- L492 **export** interface `ActiveStatic`
- L499 **export** fn `activeStatics`
- L503 fn `activeStaticsImpl`
- L524 **export** fn `abilitiesIgnored`
- L532 fn `turnIgnored`
- L546 fn `permanentIgnores`
- L557 **export** fn `spellEffectsIgnored`
- L564 fn `namedIgnored`
- L573 **export** fn `cardLabel`
- L590 **export** fn `shieldTriggerIgnored`
- L607 **export** fn `shieldTriggerLocked`
- L615 fn `ownerMatches`
- L619 fn `appliesToCreature`
- L629 fn `mergeKeywords`
- L644 **export** fn `keywords`
- L648 fn `keywordsImpl`
- L665 **export** fn `withoutAttackLocks`
- L671 **export** fn `ignoresAttackLocks`
- L675 **export** fn `power`
- L679 fn `powerImpl`
- L699 **export** fn `breakerCount`
- L719 fn `justDiving`
- L726 **export** fn `isUntargetable`
- L736 **export** fn `cannotBeAttacked`
- L742 **export** fn `oncePerTurnCostMods`
- L763 **export** fn `effectiveCost`
- L767 fn `effectiveCostImpl`
- L837 fn `civFloor`
- L842 **export** fn `evolveCount`
- L847 fn `bestEvolveTotal`
- L854 **export** fn `usesHyperEnergy`
- L862 **export** fn `sasageruCandidates`
- L874 **export** fn `minimalSacrifice`
- L889 **export** fn `playLimitReached`
- L904 **export** fn `isAura`
- L908 **export** fn `isCrossGear`
- L913 **export** fn `isGrCard`
- L918 **export** fn `canCross`
- L928 **export** fn `cannotLeaveNow`
- L938 **export** fn `cannotLose`
- L948 **export** fn `handProtected`
- L953 **export** fn `forcedAttackers`
- L958 **export** fn `entryBlocked`
- L969 **export** fn `useBlocked`
- L985 **export** fn `freeCross`
- L990 **export** fn `crossCost`
- L994 **export** fn `playRestriction`
- L1027 **export** fn `isSummoningSick`
- L1036 **export** fn `canAttackWith`
- L1040 fn `canAttackWithImpl`
- L1059 **export** fn `attackTargets`
- L1063 fn `attackTargetsImpl`
- L1102 **export** fn `blockersFor`
- L1129 **export** fn `targetCandidates`
- L1158 **export** fn `countQuantity`
- L1183 **export** fn `evalCondition`
- L1342 fn `simpleSpec`
- L1347 **export** fn `multiEvolveSpec`
- L1352 **export** fn `evolveSourceCandidates`
- L1365 **export** fn `validEvolveSources`
- L1376 **export** fn `defaultEvolveSources`
- L1400 **export** fn `evolutionBases`
- L1416 fn `matchesEvolvesFrom`
- L1425 **export** fn `canBeEvolutionSource`
- L1439 **export** fn `choosePayment`
- L1446 **export** fn `untappedPaySources`
- L1454 **export** fn `manaNumber`
- L1459 **export** fn `payMana`
- L1507 fn `assignCivs`
- L1525 **export** fn `altCost`
- L1547 **export** fn `altPayment`
- L1552 **export** fn `altPlaysOf`
- L1567 **export** fn `altUsable`
- L1582 **export** fn `canPlayAlt`
- L1590 **export** fn `fushigiCandidates`
- L1594 **export** fn `canPlay`
- L1598 fn `canPlayImpl`
- L1618 **export** fn `untappedManaCount`
- L1623 **export** fn `resolvingSpells`
- L1630 **export** fn `handCards`
- L1637 **export** fn `zoneList`
- L1641 **export** fn `isIdle`
- L1645 **export** fn `instancesIn`
- L1650 **export** fn `attackSwapCandidates`
- L1677 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1185 · and:1187 · or:1189 · compare:1191 · attackedThisTurn:1196 · selfIsEvolution:1198 · summonedThisTurn:1204 · castThisTurn:1206 · turnTally:1208 · chosenDistinctNames:1218 · didNot:1222 · leftBattleThisTurn:1224 · shieldLeftThisTurn:1226 · enteredFreeThisTurn:1228 · nthAttackThisTurn:1230 · enteredNamedThisTurn:1232 · firstAttackThisTurn:1234 · crossed:1236 · entry:1240 · godLinked:1249 · shieldForce:1251 · selfPower:1255 · paidWithRace:1260 · hadUnderCost:1262 · godLinkCount:1264 · selfAttacking:1266 · civsInBattle:1268 · gearAttached:1280 · selfTapped:1284 · wonBattleThisTurn:1286 · selfEnteredThisTurn:1288 · attackedWithPower:1290 · subjectEnteredFree:1294 · enteredThisTurn:1296 · underCount:1300 · opponentTurn:1302 · inExtraTurn:1304 · shieldsBrokenThisTurn:1306 · playedFreeThisTurn:1308 · enteredByRevolution:1312 · usedThisTurn:1314 · chosenMatches:1316 · selfEnteredByAlt:1320 · selfHyper:1322 · selfSealed:1324 · manaPutThisTurn:1326 · selfUntappedAtStart:1328 · firstTapThisTurn:1330

